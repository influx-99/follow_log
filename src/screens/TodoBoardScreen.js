import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  StyleSheet,
  Pressable,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import axios from 'axios';
import { useIsFocused } from '@react-navigation/native';
import { AuthStore } from '../store/auth';
import { BASE_URL } from '../store/url';

const STATUS_FLOW = [
  { key: 'pending', label: 'Pending', color: '#f59e0b', bg: '#fef3c7' },
  { key: 'start', label: 'Start', color: '#0284c7', bg: '#e0f2fe' },
  { key: 'complete', label: 'Done', color: '#16a34a', bg: '#dcfce7' },
];

const NEXT_STATUS_MAP = {
  pending: 'start',
  start: 'complete',
  complete: 'pending',
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const computeLocalCounts = (items) => ({
  all: items.length,
  pending: items.filter((t) => t.status === 'pending').length,
  start: items.filter((t) => t.status === 'start').length,
  complete: items.filter((t) => t.status === 'complete').length,
});

const formatDateDDMMYYYY = (dateObj) => {
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const yyyy = dateObj.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

const parseDateDDMMYYYY = (str) => {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec((str || '').trim());
  if (!match) return new Date();
  const d = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
  return Number.isNaN(d.getTime()) ? new Date() : d;
};

const toISODateFromDDMMYYYY = (str) => {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec((str || '').trim());
  if (!match) return (str || '').trim();
  return `${match[3]}-${match[2]}-${match[1]}`;
};

const formatDisplayDate = (val) => {
  if (!val) return '-';
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(val).trim());
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }
  return String(val);
};

const buildMonthCells = (year, monthIndex) => {
  const firstDayOfMonth = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDayOfMonth; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, monthIndex, day));
  }
  return cells;
};

const TodoCard = ({ item, onRequestStatusChange, onRequestRemarkOnly }) => {
  const currentMeta =
    STATUS_FLOW.find((s) => s.key === item.status) || STATUS_FLOW[0];
  const nextKey = NEXT_STATUS_MAP[item.status] || 'start';
  const nextMeta =
    STATUS_FLOW.find((s) => s.key === nextKey) || STATUS_FLOW[1];

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={[styles.badge, { backgroundColor: currentMeta.bg }]}>
          <Text style={[styles.badgeText, { color: currentMeta.color }]}>
            {currentMeta.label}
          </Text>
        </View>
      </View>

      {item.description ? (
        <Text style={styles.cardDesc} numberOfLines={2}>
          {item.description}
        </Text>
      ) : null}

      <View style={styles.metaRow}>
        <Text style={styles.metaText}>
          Due: {formatDisplayDate(item.due_date_fmt || item.due_date)}
        </Text>
        <Text style={styles.metaText}>
          To: {item.assigned_name || 'Self'}
        </Text>
      </View>

      {item.remark ? (
        <Text style={styles.remarkText} numberOfLines={2}>
          Remark: {item.remark}
        </Text>
      ) : null}

      <View style={styles.cardFooter}>
        <Pressable
          style={styles.remarkOnlyBtn}
          onPress={() => onRequestRemarkOnly(item, currentMeta)}
        >
          <Text style={styles.remarkOnlyBtnText}>Update Remark</Text>
        </Pressable>

        <Pressable
          style={[styles.moveBtn, { backgroundColor: nextMeta.color }]}
          onPress={() => onRequestStatusChange(item, currentMeta, nextKey, nextMeta)}
        >
          <Text style={styles.moveBtnText}>Move to {nextMeta.label}</Text>
        </Pressable>
      </View>
    </View>
  );
};

export const TodoBoardScreen = ({ navigation, route }) => {
  const { titleShown } = route?.params ?? {};
  const isFocused = useIsFocused();

  const {
    state: { customConfig, jwt, select_team, teamArray },
  } = AuthStore;

  const teamList = Array.isArray(teamArray) ? teamArray : [];

  const [activeStage, setActiveStage] = useState('all'); // 'all' | 'pending' | 'start' | 'complete'
  const [todos, setTodos] = useState([]);
  const todosRef = useRef([]);
  todosRef.current = todos;

  const [stageCounts, setStageCounts] = useState({
    all: 0,
    pending: 0,
    start: 0,
    complete: 0,
  });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Popup state for remark-only or status + remark update
  const [remarkModalVisible, setRemarkModalVisible] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState(null);
  const [targetStatusMeta, setTargetStatusMeta] = useState(null);
  const [remarkOnlyMode, setRemarkOnlyMode] = useState(false);
  const [remarkInput, setRemarkInput] = useState('');

  // Popup state for Add To-Do modal
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [submittingTodo, setSubmittingTodo] = useState(false);
  const [todoTitle, setTodoTitle] = useState('');
  const [titleError, setTitleError] = useState('');
  const [todoDescription, setTodoDescription] = useState('');
  const [todoDueDate, setTodoDueDate] = useState(formatDateDDMMYYYY(new Date()));
  const [todoAssignTo, setTodoAssignTo] = useState('');
  const [todoRemark, setTodoRemark] = useState('');

  // Calendar picker modal state
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const LIMIT = 15;
  const cleanBaseUrl = (BASE_URL || '').replace(/\/+$/, '');

  const fetchTodos = useCallback(
    async (targetPage = 1, isRefresh = false) => {
      if (!jwt) {
        setInitialLoad(false);
        setLoadingMore(false);
        setRefreshing(false);
        return;
      }

      if (targetPage === 1 && !isRefresh) {
        setInitialLoad(true);
      } else if (targetPage > 1) {
        setLoadingMore(true);
      }

      try {
        const payload = JSON.stringify({
          jwt: jwt,
          team_id: select_team || 0,
          status: activeStage === 'all' ? '' : activeStage,
          page: targetPage,
          limit: LIMIT,
        });


        const response = await axios.post(
          `${cleanBaseUrl}/todos`,
          payload,
          customConfig
        );

        if (response.data && (response.data.status === 200 || response.data.status === '200')) {
          const incoming = Array.isArray(response.data.todos) ? response.data.todos : [];
          const mergedList =
            targetPage === 1 ? incoming : [...todosRef.current, ...incoming];

          todosRef.current = mergedList;
          setTodos(mergedList);
          setPage(Number(response.data.page) || targetPage);
          setHasMore(Boolean(response.data.has_more));

          if (response.data.counts) {
            setStageCounts({
              all: Number(response.data.counts.all ?? 0),
              pending: Number(response.data.counts.pending ?? 0),
              start: Number(response.data.counts.start ?? 0),
              complete: Number(response.data.counts.complete ?? 0),
            });
          } else if (activeStage === 'all') {
            setStageCounts(computeLocalCounts(mergedList));
          }
        }
      } catch (err) {
        console.log('Error fetching todos:', err);
      } finally {
        setInitialLoad(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [jwt, select_team, activeStage, customConfig, cleanBaseUrl]
  );

  useEffect(() => {
    if (isFocused) {
      fetchTodos(1, false);
    }
  }, [isFocused, activeStage, select_team, fetchTodos]);

  const openCalendarModal = () => {
    const baseDate = parseDateDDMMYYYY(todoDueDate);
    setCalendarMonth({
      year: baseDate.getFullYear(),
      month: baseDate.getMonth(),
    });
    setCalendarVisible(true);
  };

  const shiftCalendarMonth = (delta) => {
    setCalendarMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleSelectCalendarDate = (dateObj) => {
    setTodoDueDate(formatDateDDMMYYYY(dateObj));
    setCalendarVisible(false);
  };

  const openAddTodoModal = () => {
    const currentTeamList = Array.isArray(AuthStore?.state?.teamArray)
      ? AuthStore.state.teamArray
      : [];

    setTodoTitle('');
    setTitleError('');
    setTodoDescription('');
    setTodoDueDate(formatDateDDMMYYYY(new Date()));

    const defaultAssignee =
      currentTeamList.length > 0
        ? String(
            currentTeamList[0].id ??
              currentTeamList[0].team_id ??
              currentTeamList[0].user_id ??
              ''
          )
        : '';

    setTodoAssignTo(defaultAssignee);
    setTodoRemark('');
    setAddModalVisible(true);
  };

  const handleSaveNewTodo = async () => {
    if (!todoTitle.trim()) {
      setTitleError('Title is required.');
      return;
    }

    setTitleError('');
    setSubmittingTodo(true);
    try {
      const payload = JSON.stringify({
        jwt: jwt,
        team_id: select_team || 0,
        title: todoTitle.trim(),
        description: todoDescription.trim(),
        due_date: toISODateFromDDMMYYYY(todoDueDate),
        assign_to: todoAssignTo || select_team,
        remark: todoRemark.trim(),
      });

      console.log(payload)
      //return;

      const res = await axios.post(`${cleanBaseUrl}/addTodo`, payload, customConfig);

      if (res.data && (res.data.status === 200 || res.data.status === '200')) {
        setAddModalVisible(false);
        await fetchTodos(1, true);
      } else {
        Alert.alert('Failed', res.data?.message || 'Could not add to-do.');
      }
    } catch (err) {
      console.log('Error adding todo:', err);
      Alert.alert('Error', 'Unable to save to-do. Please try again.');
    } finally {
      setSubmittingTodo(false);
    }
  };

  const adjustCountsOnStatusChange = (oldStatus, newStatus) => {
    if (oldStatus === newStatus) return;
    setStageCounts((prev) => ({
      ...prev,
      [oldStatus]: Math.max(0, (prev[oldStatus] ?? 0) - 1),
      [newStatus]: (prev[newStatus] ?? 0) + 1,
    }));
  };

  const executeStatusChange = async (item, newStatus, updatedRemark = item.remark || '') => {
    const previousTodos = [...todosRef.current];
    const previousCounts = { ...stageCounts };
    const oldStatus = item.status;

    setTodos((prev) => {
      const updated = prev.map((t) =>
        String(t.todo_id) === String(item.todo_id)
          ? {
              ...t,
              status: newStatus,
              remark: updatedRemark,
              status_label:
                newStatus === 'complete'
                  ? 'Done'
                  : newStatus.charAt(0).toUpperCase() + newStatus.slice(1),
            }
          : t
      );

      if (activeStage !== 'all' && oldStatus === activeStage && newStatus !== activeStage) {
        return updated.filter((t) => String(t.todo_id) !== String(item.todo_id));
      }
      return updated;
    });

    adjustCountsOnStatusChange(oldStatus, newStatus);

    try {
      const payload = JSON.stringify({
        jwt: jwt,
        todo_id: item.todo_id,
        status: newStatus,
        remark: updatedRemark,
      });

      const res = await axios.post(
        `${cleanBaseUrl}/updateTodoStatus`,
        payload,
        customConfig
      );

      if (!res.data || (res.data.status !== 200 && res.data.status !== '200')) {
        setTodos(previousTodos);
        setStageCounts(previousCounts);
        Alert.alert('Update Failed', res.data?.message || 'Could not update to-do.');
      } else {
        if (res.data.counts) {
          setStageCounts({
            all: Number(res.data.counts.all ?? stageCounts.all),
            pending: Number(res.data.counts.pending ?? stageCounts.pending),
            start: Number(res.data.counts.start ?? stageCounts.start),
            complete: Number(res.data.counts.complete ?? stageCounts.complete),
          });
        }
        await fetchTodos(1, true);
      }
    } catch (err) {
      console.log('Error updating todo:', err);
      setTodos(previousTodos);
      setStageCounts(previousCounts);
      Alert.alert('Error', 'Unable to update to-do. Please try again.');
    }
  };

  const handleRequestRemarkOnly = (item, currentMeta) => {
    setSelectedTodo(item);
    setTargetStatusMeta(currentMeta);
    setRemarkOnlyMode(true);
    setRemarkInput(item.remark || '');
    setRemarkModalVisible(true);
  };

  const handleRequestStatusChange = (item, currentMeta, nextKey, nextMeta) => {
    if (nextKey === 'pending' || nextKey === 'start' || nextKey === 'complete') {
      setSelectedTodo(item);
      setTargetStatusMeta(nextMeta);
      setRemarkOnlyMode(false);
      setRemarkInput(item.remark || '');
      setRemarkModalVisible(true);
      return;
    }

    Alert.alert(
      `Move to ${nextMeta.label}?`,
      `Change "${item.title}" from ${currentMeta.label} to ${nextMeta.label}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: `Yes, ${nextMeta.label}`,
          onPress: () => executeStatusChange(item, nextKey, item.remark || ''),
        },
      ]
    );
  };

  const handleConfirmRemarkModal = () => {
    if (!selectedTodo) return;
    const itemToUpdate = selectedTodo;
    const finalStatusKey = remarkOnlyMode
      ? itemToUpdate.status
      : targetStatusMeta?.key || itemToUpdate.status;
    const finalRemark = remarkInput.trim();

    setRemarkModalVisible(false);
    setSelectedTodo(null);
    setTargetStatusMeta(null);
    setRemarkOnlyMode(false);
    executeStatusChange(itemToUpdate, finalStatusKey, finalRemark);
  };

  const handleCloseRemarkModal = () => {
    setRemarkModalVisible(false);
    setSelectedTodo(null);
    setTargetStatusMeta(null);
    setRemarkOnlyMode(false);
  };

  const handleLoadMore = () => {
    if (!loadingMore && !initialLoad && hasMore) {
      fetchTodos(page + 1, false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchTodos(1, true);
  };

  const modalTitle = remarkOnlyMode
    ? 'Update Remark Only'
    : `Move to ${targetStatusMeta?.label || 'Pending'}`;
  const modalButtonText = remarkOnlyMode
    ? 'Save Remark'
    : `${targetStatusMeta?.label || 'Pending'} & Save`;
  const modalAccentColor = remarkOnlyMode
    ? '#374151'
    : targetStatusMeta?.color || '#f59e0b';

  const calendarCells = buildMonthCells(calendarMonth.year, calendarMonth.month);
  const todayFormatted = formatDateDDMMYYYY(new Date());

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {titleShown !== 0 && (
          <View style={styles.headerBar}>
            <Text style={styles.titleForm}>To-Do Flow (Pending → Start → Done)</Text>
          </View>
        )}

        {/* Stage Summary & Filter Bar */}
        <View style={styles.stageBar}>
          <Pressable
            style={[
              styles.stageChip,
              activeStage === 'all' && styles.stageChipActive,
            ]}
            onPress={() => setActiveStage('all')}
          >
            <Text
              style={[
                styles.stageChipText,
                activeStage === 'all' && styles.stageChipTextActive,
              ]}
            >
              All ({stageCounts.all})
            </Text>
          </Pressable>

          {STATUS_FLOW.map((stage) => {
            const isSelected = activeStage === stage.key;
            return (
              <Pressable
                key={stage.key}
                style={[
                  styles.stageChip,
                  isSelected && { backgroundColor: stage.color, borderColor: stage.color },
                ]}
                onPress={() => setActiveStage(stage.key)}
              >
                <Text
                  style={[
                    styles.stageChipText,
                    isSelected && styles.stageChipTextActive,
                  ]}
                >
                  {stage.label} ({stageCounts[stage.key]})
                </Text>
              </Pressable>
            );
          })}
        </View>

        {initialLoad ? (
          <View style={styles.centerLoader}>
            <ActivityIndicator size="large" color="#16a34a" />
          </View>
        ) : (
          <FlatList
            data={todos}
            keyExtractor={(item, index) =>
              item.todo_id !== undefined && item.todo_id !== null
                ? String(item.todo_id)
                : `todo-${index}`
            }
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
            renderItem={({ item }) => (
              <TodoCard
                item={item}
                onRequestStatusChange={handleRequestStatusChange}
                onRequestRemarkOnly={handleRequestRemarkOnly}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No to-dos found.</Text>
              </View>
            }
            ListFooterComponent={
              loadingMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color="#0284c7" />
                </View>
              ) : null
            }
          />
        )}

        {/* Floating + Button to Add To-Do */}
        <Pressable
          style={styles.fabButton}
          onPress={openAddTodoModal}
          accessibilityLabel="Add To-Do"
        >
          <Text style={styles.fabPlusText}>+</Text>
        </Pressable>

        {/* Add To-Do Modal */}
        <Modal
          visible={addModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setAddModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalTitle}>Add To-Do</Text>

                {/* Title * with Red Border Validation */}
                <Text style={styles.modalLabel}>Title *</Text>
                <TextInput
                  style={[
                    styles.fieldInput,
                    titleError ? styles.inputErrorBorder : null,
                  ]}
                  value={todoTitle}
                  onChangeText={(text) => {
                    setTodoTitle(text);
                    if (titleError && text.trim()) {
                      setTitleError('');
                    }
                  }}
                  placeholder="Enter to-do title"
                  placeholderTextColor="#9ca3af"
                />
                {titleError ? (
                  <Text style={styles.errorText}>{titleError}</Text>
                ) : null}

                {/* Description */}
                <Text style={styles.modalLabel}>Description</Text>
                <TextInput
                  style={[styles.fieldInput, styles.multilineInput]}
                  value={todoDescription}
                  onChangeText={setTodoDescription}
                  placeholder="Enter description..."
                  placeholderTextColor="#9ca3af"
                  multiline
                  numberOfLines={3}
                />

                {/* Due Date with Calendar Picker */}
                <View style={styles.dateHeaderRow}>
                  <Text style={styles.modalLabel}>Due Date</Text>
                  <View style={styles.quickDateRow}>
                    <Pressable
                      style={styles.quickDateChip}
                      onPress={() => setTodoDueDate(formatDateDDMMYYYY(new Date()))}
                    >
                      <Text style={styles.quickDateText}>Today</Text>
                    </Pressable>
                    <Pressable
                      style={styles.quickDateChip}
                      onPress={() => {
                        const d = new Date();
                        d.setDate(d.getDate() + 1);
                        setTodoDueDate(formatDateDDMMYYYY(d));
                      }}
                    >
                      <Text style={styles.quickDateText}>Tomorrow</Text>
                    </Pressable>
                  </View>
                </View>
                <View style={styles.dateInputRow}>
                  <TextInput
                    style={[styles.fieldInput, styles.dateTextInput]}
                    value={todoDueDate}
                    onChangeText={setTodoDueDate}
                    placeholder="DD-MM-YYYY"
                    placeholderTextColor="#9ca3af"
                  />
                  <Pressable
                    style={styles.calendarOpenBtn}
                    onPress={openCalendarModal}
                  >
                    <Text style={styles.calendarOpenText}>Calendar</Text>
                  </Pressable>
                </View>

                {/* Assign To from AuthStore.state.teamArray */}
                {teamList.length > 0 ? (
                  <View style={styles.assignSection}>
                    <Text style={styles.modalLabel}>Assign To</Text>
                    <View style={styles.assigneeChipWrap}>
                      {teamList.map((member, idx) => {
                        const memberId = String(
                          member.value ?? member.id ?? idx
                        );
                        const memberName =
                          member.name ||
                          member.label ||
                          member.username ||
                          `Member ${memberId}`;
                        const isSelected = todoAssignTo === memberId;

                        return (
                          <Pressable
                            key={`${memberId}-${idx}`}
                            style={[
                              styles.assigneeChip,
                              isSelected && styles.assigneeChipActive,
                            ]}
                            onPress={() => setTodoAssignTo(memberId)}
                          >
                            <Text
                              style={[
                                styles.assigneeChipText,
                                isSelected && styles.assigneeChipTextActive,
                              ]}
                            >
                              {memberName}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                {/* Remark */}
                <Text style={styles.modalLabel}>Remark</Text>
                <TextInput
                  style={[styles.fieldInput, styles.multilineInput]}
                  value={todoRemark}
                  onChangeText={setTodoRemark}
                  placeholder="Enter remark..."
                  placeholderTextColor="#9ca3af"
                  multiline
                  numberOfLines={2}
                />

                <View style={styles.modalActions}>
                  <Pressable
                    style={styles.cancelBtn}
                    onPress={() => setAddModalVisible(false)}
                    disabled={submittingTodo}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.confirmBtn, { backgroundColor: '#16a34a' }]}
                    onPress={handleSaveNewTodo}
                    disabled={submittingTodo}
                  >
                    {submittingTodo ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.confirmBtnText}>Save To-Do</Text>
                    )}
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Calendar Picker Modal */}
        <Modal
          visible={calendarVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setCalendarVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.calendarBox}>
              <View style={styles.calHeader}>
                <Pressable
                  style={styles.calNavBtn}
                  onPress={() => shiftCalendarMonth(-1)}
                >
                  <Text style={styles.calNavText}>‹</Text>
                </Pressable>
                <Text style={styles.calMonthTitle}>
                  {MONTHS[calendarMonth.month]} {calendarMonth.year}
                </Text>
                <Pressable
                  style={styles.calNavBtn}
                  onPress={() => shiftCalendarMonth(1)}
                >
                  <Text style={styles.calNavText}>›</Text>
                </Pressable>
              </View>

              <View style={styles.weekRow}>
                {WEEKDAYS.map((dayName) => (
                  <Text key={dayName} style={styles.weekDayText}>
                    {dayName}
                  </Text>
                ))}
              </View>

              <View style={styles.daysGrid}>
                {calendarCells.map((cellDate, index) => {
                  if (!cellDate) {
                    return <View key={`empty-${index}`} style={styles.dayCell} />;
                  }
                  const formatted = formatDateDDMMYYYY(cellDate);
                  const isSelected = formatted === todoDueDate;
                  const isToday = formatted === todayFormatted;

                  return (
                    <Pressable
                      key={formatted}
                      style={[
                        styles.dayCell,
                        isToday && styles.todayCell,
                        isSelected && styles.selectedDayCell,
                      ]}
                      onPress={() => handleSelectCalendarDate(cellDate)}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isToday && styles.todayText,
                          isSelected && styles.selectedDayText,
                        ]}
                      >
                        {cellDate.getDate()}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.calFooter}>
                <Pressable
                  style={styles.cancelBtn}
                  onPress={() => setCalendarVisible(false)}
                >
                  <Text style={styles.cancelBtnText}>Close</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* Remark Popup Modal (Remark Only or Status + Remark) */}
        <Modal
          visible={remarkModalVisible}
          transparent
          animationType="fade"
          onRequestClose={handleCloseRemarkModal}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>{modalTitle}</Text>
              <Text style={styles.modalSubtitle} numberOfLines={2}>
                {selectedTodo?.title || ''}
              </Text>

              <Text style={styles.modalLabel}>Remark</Text>
              <TextInput
                style={styles.remarkInput}
                value={remarkInput}
                onChangeText={setRemarkInput}
                placeholder="Enter remark..."
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={3}
              />

              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelBtn}
                  onPress={handleCloseRemarkModal}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[styles.confirmBtn, { backgroundColor: modalAccentColor }]}
                  onPress={handleConfirmRemarkModal}
                >
                  <Text style={styles.confirmBtnText}>{modalButtonText}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  container: {
    flex: 1,
  },
  headerBar: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  titleForm: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    fontFamily: 'Poppins-SemiBold',
  },
  stageBar: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 6,
  },
  stageChip: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
    alignItems: 'center',
  },
  stageChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  stageChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
    fontFamily: 'Poppins-Regular',
  },
  stageChipTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  listContent: {
    padding: 12,
    paddingBottom: 88,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    fontFamily: 'Poppins-SemiBold',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardDesc: {
    marginTop: 5,
    fontSize: 13,
    color: '#4b5563',
    fontFamily: 'Poppins-Regular',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Poppins-Regular',
  },
  remarkText: {
    marginTop: 4,
    fontSize: 12,
    fontStyle: 'italic',
    color: '#374151',
  },
  cardFooter: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    gap: 8,
  },
  remarkOnlyBtn: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
  },
  remarkOnlyBtnText: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '700',
  },
  moveBtn: {
    flex: 1.4,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  moveBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  centerLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLoader: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  emptyBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
  },
  fabButton: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0284c7',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabPlusText: {
    color: '#fff',
    fontSize: 30,
    lineHeight: 32,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    padding: 18,
  },
  modalBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    maxHeight: '88%',
    elevation: 6,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    fontFamily: 'Poppins-SemiBold',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#4b5563',
    marginTop: 4,
    marginBottom: 12,
    fontFamily: 'Poppins-Regular',
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginTop: 10,
    marginBottom: 6,
    fontFamily: 'Poppins-SemiBold',
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#f9fafb',
  },
  inputErrorBorder: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  errorText: {
    marginTop: 4,
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '600',
  },
  multilineInput: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  dateHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  quickDateRow: {
    flexDirection: 'row',
    gap: 6,
  },
  quickDateChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#e0f2fe',
  },
  quickDateText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0284c7',
  },
  dateInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateTextInput: {
    flex: 1,
  },
  calendarOpenBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#e0f2fe',
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  calendarOpenText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0284c7',
  },
  calendarBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    elevation: 8,
  },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  calNavBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calNavText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  calMonthTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    fontFamily: 'Poppins-SemiBold',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  weekDayText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: '#6b7280',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    marginVertical: 1,
  },
  todayCell: {
    borderWidth: 1,
    borderColor: '#0284c7',
  },
  selectedDayCell: {
    backgroundColor: '#0284c7',
  },
  dayText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  todayText: {
    color: '#0284c7',
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: '700',
  },
  calFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  assignSection: {
    marginTop: 2,
  },
  assigneeChipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  assigneeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
  },
  assigneeChipActive: {
    backgroundColor: '#0284c7',
    borderColor: '#0284c7',
  },
  assigneeChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  assigneeChipTextActive: {
    color: '#fff',
  },
  remarkInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#111827',
    minHeight: 80,
    textAlignVertical: 'top',
    backgroundColor: '#f9fafb',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
    gap: 10,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
  },
  cancelBtnText: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '600',
  },
  confirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
});