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
  Keyboard,
} from 'react-native';
import axios from 'axios';
import DatePicker from 'react-native-date-picker';
import { useIsFocused } from '@react-navigation/native';
import { AuthStore } from '../store/auth';
import { BASE_URL } from '../store/url';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; // or Ionicons / Feather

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

const pad2 = (n) => String(n).padStart(2, '0');

const formatDateDDMMYYYY = (dateObj) => {
  const d =
    dateObj instanceof Date && !Number.isNaN(dateObj.getTime())
      ? dateObj
      : new Date();
  return `${pad2(d.getDate())}-${pad2(d.getMonth() + 1)}-${d.getFullYear()}`;
};

const formatTimeHHMM = (dateObj) => {
  const d =
    dateObj instanceof Date && !Number.isNaN(dateObj.getTime())
      ? dateObj
      : new Date();
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const formatTime12Hour = (timeStr) => {
  if (!timeStr) return '';
  const trimmed = String(timeStr).trim();
  if (/[APap][Mm]/.test(trimmed)) return trimmed.toUpperCase();
  const match = /(\d{1,2}):(\d{2})/.exec(trimmed);
  if (!match) return trimmed;
  let hours = Number(match[1]);
  const minutes = match[2];
  if (hours === 0 && minutes === '00') return '';
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${pad2(hours)}:${minutes} ${ampm}`;
};

const toISODatePayload = (dateObj) => {
  const d =
    dateObj instanceof Date && !Number.isNaN(dateObj.getTime())
      ? dateObj
      : new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

const formatDueDateTime = (dateVal, explicitTimeVal) => {
  if (!dateVal) return '-';
  const raw = String(dateVal).trim();

  const isoMatch =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T\s]+(\d{1,2}:\d{2}(?::\d{2})?))?/.exec(raw);
  if (isoMatch) {
    const formattedDate = `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
    const formattedTime = formatTime12Hour(
      explicitTimeVal || isoMatch[4] || ''
    );
    return formattedTime ? `${formattedDate} • ${formattedTime}` : formattedDate;
  }

  const dmyMatch = /^(\d{2}-\d{2}-\d{4})(?:\s+(.+))?/.exec(raw);
  if (dmyMatch) {
    const formattedTime = formatTime12Hour(
      explicitTimeVal || dmyMatch[2] || ''
    );
    return formattedTime ? `${dmyMatch[1]} • ${formattedTime}` : dmyMatch[1];
  }

  const extraTime = formatTime12Hour(explicitTimeVal);
  return extraTime ? `${raw} • ${extraTime}` : raw;
};

const formatLastUpdated = (val) => {
  if (!val) return 'N/A';
  const raw = String(val).trim();

  const isoMatch =
    /^(\d{4})-(\d{2})-(\d{2})(?:[T\s]+(\d{1,2}):(\d{2}))?/.exec(raw);
  if (isoMatch) {
    const datePart = `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
    if (isoMatch[4] !== undefined && isoMatch[5] !== undefined) {
      let hours = Number(isoMatch[4]);
      const mins = isoMatch[5];
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      return `${datePart} at ${pad2(hours)}:${mins} ${ampm}`;
    }
    return datePart;
  }

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    const datePart = formatDateDDMMYYYY(parsed);
    let hours = parsed.getHours();
    const mins = pad2(parsed.getMinutes());
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${datePart} at ${pad2(hours)}:${mins} ${ampm}`;
  }

  return raw;
};

const getTeamId = (item, fallbackIdx = 0) =>
  String(
    item?.value ?? item?.id ?? item?.team_id ?? item?.user_id ?? fallbackIdx
  );

const getTeamLabel = (item, fallbackIdx = 0) =>
  item?.name ||
  item?.label ||
  item?.team_name ||
  item?.username ||
  `Team ${fallbackIdx + 1}`;

const DropdownField = ({
  label,
  selectedValue,
  options,
  placeholder = 'Select an option',
  onSelect,
}) => {
  const [open, setOpen] = useState(false);

  const selectedOption = options.find(
    (opt) => String(opt.value) === String(selectedValue)
  );

  const handleOpen = () => {
    Keyboard.dismiss();
    setOpen(true);
  };

  return (
    <View style={styles.dropdownWrap}>
      {label ? <Text style={styles.modalLabel}>{label}</Text> : null}

      <Pressable
        style={styles.dropdownTrigger}
        onPress={handleOpen}
        accessibilityRole="button"
        accessibilityLabel={label || placeholder}
      >
        <Text
          style={[
            styles.dropdownTriggerText,
            !selectedOption && styles.dropdownPlaceholderText,
          ]}
          numberOfLines={1}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Text style={styles.dropdownChevron}>▼</Text>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setOpen(false)}>
          <View
            style={styles.dropdownModalBox}
            onStartShouldSetResponder={() => true}
          >
            <Text style={styles.dropdownModalTitle}>
              {label || 'Select Option'}
            </Text>
            <ScrollView style={styles.dropdownOptionsScroll}>
              {options.map((opt, idx) => {
                const isSelected = String(opt.value) === String(selectedValue);
                return (
                  <Pressable
                    key={`${opt.value}-${idx}`}
                    style={[
                      styles.dropdownOptionRow,
                      isSelected && styles.dropdownOptionRowActive,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => {
                      onSelect(opt.value, opt);
                      setOpen(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownOptionText,
                        isSelected && styles.dropdownOptionTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected ? (
                      <Text style={styles.dropdownCheck}>✓</Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const TodoCard = React.memo(
  ({ item, onRequestStatusChange, onRequestRemarkOnly }) => {
    const normalizedStatus = String(item.status || 'pending').toLowerCase();
    const currentMeta =
      STATUS_FLOW.find((s) => s.key === normalizedStatus) || STATUS_FLOW[0];
    const nextKey = NEXT_STATUS_MAP[normalizedStatus] || 'start';
    const nextMeta =
      STATUS_FLOW.find((s) => s.key === nextKey) || STATUS_FLOW[1];

    const dueDisplay = formatDueDateTime(
      item.due_date_fmt || item.due_date,
      item.due_time_fmt || item.due_time || item.time
    );

    const lastUpdatedRaw = item.update_date_fmt || item.addDt;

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
          <View style={styles.dueHighlightBadge}>
            <Text style={styles.dueHighlightLabel}>Due: </Text>
            <Text style={styles.dueHighlightValue}>{dueDisplay}</Text>
          </View>

          <Text style={styles.metaText}>
            To: {item.assigned_name || 'Self'}
          </Text>
        </View>

        <Text style={styles.lastUpdatedText}>
          Last updated: {formatLastUpdated(lastUpdatedRaw)}
        </Text>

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
            <View style={styles.remarkBtnContent}>
                <Icon name="eye-outline" size={16} color="#2563eb" />
                <Text style={styles.remarkOnlyBtnText}>Remark</Text>
            </View>
            </Pressable>

          <Pressable
            style={[styles.moveBtn, { backgroundColor: nextMeta.color }]}
            onPress={() =>
              onRequestStatusChange(item, currentMeta, nextKey, nextMeta)
            }
          >
            <Text style={styles.moveBtnText}>Move to {nextMeta.label}</Text>
          </Pressable>
        </View>
      </View>
    );
  }
);

export const TodoBoardScreen = ({ navigation, route }) => {
  const { titleShown, initialStage } = route?.params ?? {};
  const isFocused = useIsFocused();

  const authState = AuthStore?.state || {};
  const { customConfig, jwt, select_team, teamArray } = authState;

  const teamList = Array.isArray(teamArray) ? teamArray : [];

  const [activeStage, setActiveStage] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [todos, setTodos] = useState([]);
  const todosRef = useRef([]);
  todosRef.current = todos;
  const requestSeqRef = useRef(0);
  const watchdogTimerRef = useRef(null);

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
  const [errorMsg, setErrorMsg] = useState('');

  const [remarkModalVisible, setRemarkModalVisible] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState(null);
  const [targetStatusMeta, setTargetStatusMeta] = useState(null);
  const [remarkOnlyMode, setRemarkOnlyMode] = useState(false);
  const [remarkInput, setRemarkInput] = useState('');

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [submittingTodo, setSubmittingTodo] = useState(false);
  const [todoTitle, setTodoTitle] = useState('');
  const [titleError, setTitleError] = useState('');
  const [todoDescription, setTodoDescription] = useState('');

  const [dueDateTimeObj, setDueDateTimeObj] = useState(() => new Date());
  const [hasSelectedTime, setHasSelectedTime] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [pickerMode, setPickerMode] = useState('date');

  const [todoAssignTo, setTodoAssignTo] = useState('');
  const [todoRemark, setTodoRemark] = useState('');

  const LIMIT = 15;
  const cleanBaseUrl = (BASE_URL || '').replace(/\/+$/, '');

  const assignDropdownOptions = teamList.map((member, idx) => ({
    value: getTeamId(member, idx),
    label: getTeamLabel(member, idx),
  }));

  const clearWatchdog = useCallback(() => {
    if (watchdogTimerRef.current) {
      clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearWatchdog();
  }, [clearWatchdog]);

  const applyServerCounts = useCallback((data) => {
    if (!data) return;
    const totalVal = typeof data.total === 'number' ? data.total : undefined;
    const c = data.counts || {};

    setStageCounts((prev) => ({
      all:
        totalVal !== undefined
          ? totalVal
          : c.all !== undefined
          ? Number(c.all)
          : prev.all,
      pending: c.pending !== undefined ? Number(c.pending) : prev.pending,
      start: c.start !== undefined ? Number(c.start) : prev.start,
      complete: c.complete !== undefined ? Number(c.complete) : prev.complete,
    }));
  }, []);

  const fetchTodos = useCallback(
    async (targetPage = 1, isRefresh = false, queryText = searchText) => {
      if (!jwt) {
        clearWatchdog();
        setInitialLoad(false);
        setLoadingMore(false);
        setRefreshing(false);
        setErrorMsg('Session missing. Please log in again.');
        return;
      }

      const seq = ++requestSeqRef.current;
      const hasExistingItems = todosRef.current.length > 0;

      if (targetPage === 1) {
        if (isRefresh) {
          setRefreshing(true);
        } else if (!hasExistingItems) {
          setInitialLoad(true);
        } else {
          setRefreshing(true);
        }
      } else if (targetPage > 1) {
        setLoadingMore(true);
      }

      setErrorMsg('');

      // Safety watchdog so a stalled native/network call can never leave spinner stuck forever
      clearWatchdog();
      watchdogTimerRef.current = setTimeout(() => {
        if (seq === requestSeqRef.current) {
          setInitialLoad(false);
          setLoadingMore(false);
          setRefreshing(false);
          if (targetPage === 1 && todosRef.current.length === 0) {
            setErrorMsg('Loading took too long. Tap Retry to try again.');
          }
        }
      }, 16000);

      try {
        const payload = JSON.stringify({
          jwt: jwt,
          team_id: select_team || 0,
          status: activeStage === 'all' ? '' : activeStage,
          search_text: queryText.trim(),
          page: targetPage,
          limit: LIMIT,
        });

        //console.log(payload)

        //cc

        const response = await axios.post(`${cleanBaseUrl}/todos`, payload, {
          ...(customConfig || {}),
          timeout: 15000,
        });

        if (seq !== requestSeqRef.current) return;

        if (
          response.data &&
          (response.data.status === 200 || response.data.status === '200')
        ) {
          const incoming = Array.isArray(response.data.todos)
            ? response.data.todos
            : [];

          const filteredIncoming =
            activeStage === 'all'
              ? incoming
              : incoming.filter(
                  (t) => String(t.status || '').toLowerCase() === activeStage
                );

          const mergedList =
            targetPage === 1
              ? filteredIncoming
              : [...todosRef.current, ...filteredIncoming];

          todosRef.current = mergedList;
          setTodos(mergedList);
          setPage(Number(response.data.page) || targetPage);
          setHasMore(Boolean(response.data.has_more));
          setErrorMsg('');
          applyServerCounts(response.data);
        } else if (targetPage === 1) {
          setErrorMsg(response.data?.message || 'Unable to load to-dos.');
        }
      } catch (err) {
        if (seq === requestSeqRef.current) {
          console.log('Error fetching todos:', err);
          if (targetPage === 1) {
            setErrorMsg(
              err?.code === 'ECONNABORTED'
                ? 'Request timed out. Tap Retry to load again.'
                : 'Could not load to-dos. Check connection and retry.'
            );
          }
        }
      } finally {
        if (seq === requestSeqRef.current) {
          clearWatchdog();
          setInitialLoad(false);
          setLoadingMore(false);
          setRefreshing(false);
        }
      }
    },
    [
      jwt,
      select_team,
      activeStage,
     // searchText,
      customConfig,
      cleanBaseUrl,
      applyServerCounts,
      clearWatchdog,
    ]
  );

  useEffect(() => {
    if (isFocused) {
      fetchTodos(1, todosRef.current.length > 0,searchText);
    }
  }, [isFocused, activeStage, select_team, fetchTodos]);

  useEffect(() => {
    const requestedStage = String(initialStage || '').toLowerCase();
    if (requestedStage === 'pending' || requestedStage === 'all') {
      setPage(1);
      setHasMore(false);
      setActiveStage(requestedStage);
      navigation.setParams({ initialStage: undefined });
    }
  }, [initialStage, navigation]);

  const handleBackToHome = () => {
    if (navigation?.canGoBack && navigation.canGoBack()) {
      navigation.goBack();
    } else if (navigation?.navigate) {
      navigation.navigate('Home');
    }
  };

  const handleStageChange = (newStage) => {
    if (newStage === activeStage) return;
    setPage(1);
    setHasMore(false);
    setActiveStage(newStage);
  };

  const openPickerWithMode = (mode) => {
    Keyboard.dismiss();
    setPickerMode(mode);
    setDatePickerOpen(true);
  };

  const handleConfirmDatePicker = (selectedDate) => {
    setDatePickerOpen(false);
    setDueDateTimeObj(selectedDate);
    if (pickerMode === 'time' || pickerMode === 'datetime') {
      setHasSelectedTime(true);
    }
  };

  const openAddTodoModal = () => {
    const currentTeamList = Array.isArray(AuthStore?.state?.teamArray)
      ? AuthStore.state.teamArray
      : [];

    setTodoTitle('');
    setTitleError('');
    setTodoDescription('');
    setDueDateTimeObj(new Date());
    setHasSelectedTime(false);

    const defaultAssignee =
      currentTeamList.length > 0 ? getTeamId(currentTeamList[0], 0) : '';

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
      const dueDatePayload = toISODatePayload(dueDateTimeObj);
      const dueTimePayload = hasSelectedTime
        ? formatTimeHHMM(dueDateTimeObj)
        : '';

      const payload = JSON.stringify({
        jwt: jwt,
        team_id: select_team || 0,
        title: todoTitle.trim(),
        description: todoDescription.trim(),
        due_date: dueDatePayload,
        due_time: dueTimePayload,
        assign_to: todoAssignTo || select_team || 0,
        remark: todoRemark.trim(),
      });

      const res = await axios.post(`${cleanBaseUrl}/addTodo`, payload, {
        ...(customConfig || {}),
        timeout: 15000,
      });

      if (res.data && (res.data.status === 200 || res.data.status === '200')) {
        if (typeof res.data.total === 'number') {
          setStageCounts((prev) => ({
            ...prev,
            all: res.data.total,
            pending: prev.pending + 1,
          }));
        }
        setAddModalVisible(false);
        await fetchTodos(1, true,searchText);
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

  const executeStatusChange = async (
    item,
    newStatus,
    updatedRemark = item.remark || ''
  ) => {
    const previousTodos = [...todosRef.current];
    const previousCounts = { ...stageCounts };
    const oldStatus = String(item.status || '').toLowerCase();
    const nowIso = new Date().toISOString();

    setTodos((prev) => {
      const updated = prev.map((t) =>
        String(t.todo_id) === String(item.todo_id)
          ? {
              ...t,
              status: newStatus,
              remark: updatedRemark,
              updated_at: nowIso,
              status_label:
                newStatus === 'complete'
                  ? 'Done'
                  : newStatus.charAt(0).toUpperCase() + newStatus.slice(1),
            }
          : t
      );

      if (
        activeStage !== 'all' &&
        oldStatus === activeStage &&
        newStatus !== activeStage
      ) {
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
        {
          ...(customConfig || {}),
          timeout: 15000,
        }
      );

      if (
        !res.data ||
        (res.data.status !== 200 && res.data.status !== '200')
      ) {
        setTodos(previousTodos);
        setStageCounts(previousCounts);
        Alert.alert(
          'Update Failed',
          res.data?.message || 'Could not update to-do.'
        );
      } else {
        await fetchTodos(1, true,searchText);
      }
    } catch (err) {
      console.log('Error updating todo:', err);
      setTodos(previousTodos);
      setStageCounts(previousCounts);
      Alert.alert('Error', 'Unable to update to-do. Please try again.');
    }
  };

  const handleRequestRemarkOnly = useCallback((item, currentMeta) => {
    setSelectedTodo(item);
    setTargetStatusMeta(currentMeta);
    setRemarkOnlyMode(true);
    setRemarkInput(item.remark || '');
    setRemarkModalVisible(true);
  }, []);

  const handleRequestStatusChange = useCallback(
    (item, currentMeta, nextKey, nextMeta) => {
      if (
        nextKey === 'pending' ||
        nextKey === 'start' ||
        nextKey === 'complete'
      ) {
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
    },
    [executeStatusChange]
  );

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
    if (!loadingMore && !initialLoad && !refreshing && hasMore) {
      fetchTodos(page + 1, false,searchText);
    }
  };

  const handleRefresh = () => {
    fetchTodos(1, true,searchText);
  };

  const renderTodoItem = useCallback(
    ({ item }) => (
      <TodoCard
        item={item}
        onRequestStatusChange={handleRequestStatusChange}
        onRequestRemarkOnly={handleRequestRemarkOnly}
      />
    ),
    [handleRequestStatusChange, handleRequestRemarkOnly]
  );

  const keyExtractor = useCallback(
    (item, index) =>
      item.todo_id !== undefined && item.todo_id !== null
        ? String(item.todo_id)
        : `todo-${index}`,
    []
  );

  const modalTitle = remarkOnlyMode
    ? 'Update Remark Only'
    : `Move to ${targetStatusMeta?.label || 'Pending'}`;
  const modalButtonText = remarkOnlyMode
    ? 'Save Remark'
    : `${targetStatusMeta?.label || 'Pending'} & Save`;
  const modalAccentColor = remarkOnlyMode
    ? '#374151'
    : targetStatusMeta?.color || '#f59e0b';

  const formattedDueDateStr = formatDateDDMMYYYY(dueDateTimeObj);
  const formattedDueTimeStr = hasSelectedTime
    ? formatTime12Hour(formatTimeHHMM(dueDateTimeObj))
    : 'Not set (Optional)';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.headerBar}>
          <Pressable
            style={styles.backButton}
            onPress={handleBackToHome}
            accessibilityRole="button"
            accessibilityLabel="Back to Home"
          >
            <Text style={styles.backButtonText}>← Home</Text>
          </Pressable>

          {titleShown !== 0 && (
            <Text style={styles.titleForm} numberOfLines={1}>
              Flow (Pending → Start → Done)
            </Text>
          )}
        </View>

        <View style={styles.searchRow}>
            <TextInput
                style={styles.searchInput}
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Search to-dos..."
                placeholderTextColor="#9ca3af"
                returnKeyType="search"
                onSubmitEditing={() => fetchTodos(1, true, searchText)}
            />
            <Pressable
                style={styles.searchBtn}
                onPress={() => fetchTodos(1, true, searchText)}
            >
                <Text style={styles.searchBtnText}>Search</Text>
            </Pressable>
        </View>

        <View style={styles.stageBar}>
          <Pressable
            style={[
              styles.stageChip,
              activeStage === 'all' && styles.stageChipActive,
            ]}
            onPress={() => handleStageChange('all')}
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
                  isSelected && {
                    backgroundColor: stage.color,
                    borderColor: stage.color,
                  },
                ]}
                onPress={() => handleStageChange(stage.key)}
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

        {initialLoad && todos.length === 0 ? (
          <View style={styles.centerLoader}>
            <ActivityIndicator size="large" color="#16a34a" />
          </View>
        ) : (
          <FlatList
            data={todos}
            keyExtractor={keyExtractor}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
            renderItem={renderTodoItem}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>
                  {errorMsg || 'No to-dos found.'}
                </Text>
                {errorMsg ? (
                  <Pressable
                    style={styles.retryBtn}
                    onPress={() => fetchTodos(1, false,searchText)}
                  >
                    <Text style={styles.retryBtnText}>Retry</Text>
                  </Pressable>
                ) : null}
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

                <View style={styles.dateHeaderRow}>
                  <Text style={styles.modalLabel}>Due Date</Text>
                  <View style={styles.quickDateRow}>
                    <Pressable
                      style={styles.quickDateChip}
                      onPress={() => {
                        const now = new Date();
                        setDueDateTimeObj((prev) => {
                          const next = new Date(prev);
                          next.setFullYear(
                            now.getFullYear(),
                            now.getMonth(),
                            now.getDate()
                          );
                          return next;
                        });
                      }}
                    >
                      <Text style={styles.quickDateText}>Today</Text>
                    </Pressable>
                    <Pressable
                      style={styles.quickDateChip}
                      onPress={() => {
                        const tmr = new Date();
                        tmr.setDate(tmr.getDate() + 1);
                        setDueDateTimeObj((prev) => {
                          const next = new Date(prev);
                          next.setFullYear(
                            tmr.getFullYear(),
                            tmr.getMonth(),
                            tmr.getDate()
                          );
                          return next;
                        });
                      }}
                    >
                      <Text style={styles.quickDateText}>Tomorrow</Text>
                    </Pressable>
                  </View>
                </View>

                <Pressable
                  style={styles.pickerButton}
                  onPress={() => openPickerWithMode('date')}
                >
                  <Text style={styles.pickerButtonText}>
                    {formattedDueDateStr}
                  </Text>
                  <Text style={styles.pickerActionLabel}>Pick Date</Text>
                </Pressable>

                <View style={styles.dateHeaderRow}>
                  <Text style={styles.modalLabel}>Due Time (Optional)</Text>
                  {hasSelectedTime ? (
                    <Pressable
                      style={styles.clearTimeBtn}
                      onPress={() => setHasSelectedTime(false)}
                    >
                      <Text style={styles.clearTimeText}>Clear Time</Text>
                    </Pressable>
                  ) : null}
                </View>

                <Pressable
                  style={styles.pickerButton}
                  onPress={() => openPickerWithMode('time')}
                >
                  <Text
                    style={[
                      styles.pickerButtonText,
                      !hasSelectedTime && styles.dropdownPlaceholderText,
                    ]}
                  >
                    {formattedDueTimeStr}
                  </Text>
                  <Text style={styles.pickerActionLabel}>Pick Time</Text>
                </Pressable>

                {assignDropdownOptions.length > 0 ? (
                  <DropdownField
                    label="Team"
                    selectedValue={todoAssignTo}
                    options={assignDropdownOptions}
                    placeholder="Select Team"
                    onSelect={(val) => setTodoAssignTo(String(val))}
                  />
                ) : null}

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

        {/* Status / Remark Modal */}
        <Modal
          visible={remarkModalVisible}
          transparent
          animationType="fade"
          onRequestClose={handleCloseRemarkModal}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>{modalTitle}</Text>
              {selectedTodo ? (
                <Text style={styles.modalSubtitle} numberOfLines={2}>
                  {selectedTodo.title}
                </Text>
              ) : null}

              <Text style={styles.modalLabel}>Remark</Text>
              <TextInput
                style={[styles.fieldInput, styles.multilineInput]}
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

        <DatePicker
          modal
          open={datePickerOpen}
          date={dueDateTimeObj}
          mode={pickerMode}
          onConfirm={handleConfirmDatePicker}
          onCancel={() => setDatePickerOpen(false)}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  container: { flex: 1, backgroundColor: '#f8fafc' },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 4,
    gap: 8,
  },
  backButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#fff',
  },
  backButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
  },
  titleForm: { flex: 1, fontSize: 15, fontWeight: '700', color: '#0f172a' },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 6,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: 38,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 13,
    color: '#0f172a',
  },
  searchBtn: {
    height: 38,
    paddingHorizontal: 14,
    backgroundColor: '#1e293b',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  stageBar: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
  },
  stageChip: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  stageChipActive: { backgroundColor: '#0f172a', borderColor: '#0f172a' },
  stageChipText: { fontSize: 11, fontWeight: '600', color: '#334155' },
  stageChipTextActive: { color: '#fff' },
  listContent: { paddingHorizontal: 12, paddingBottom: 88 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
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
    color: '#0f172a',
  },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  cardDesc: { fontSize: 13, color: '#475569', marginTop: 5 },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  dueHighlightBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  dueHighlightLabel: { fontSize: 11, fontWeight: '600', color: '#64748b' },
  dueHighlightValue: { fontSize: 11, fontWeight: '700', color: '#0f172a' },
  metaText: { fontSize: 12, color: '#475569', fontWeight: '500' },
  lastUpdatedText: { fontSize: 11, color: '#64748b', marginTop: 4 },
  remarkText: { fontSize: 12, color: '#334155', marginTop: 5, fontStyle: 'italic' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
    flexWrap: 'wrap',
  },
  remarkOnlyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
  },
  remarkOnlyBtnText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  moveBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  moveBtnText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  centerLoader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  footerLoader: { paddingVertical: 14, alignItems: 'center' },
  emptyBox: { paddingVertical: 40, alignItems: 'center', paddingHorizontal: 16 },
  emptyText: { fontSize: 14, color: '#64748b', textAlign: 'center' },
  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#1e293b',
  },
  retryBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  fabButton: {
    position: 'absolute',
    right: 18,
    bottom: 22,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#16a34a',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  fabPlusText: { fontSize: 28, color: '#fff', lineHeight: 30, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    maxHeight: '88%',
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  modalSubtitle: { fontSize: 13, color: '#475569', marginBottom: 10 },
  modalLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginTop: 8,
    marginBottom: 4,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#fff',
  },
  multilineInput: { minHeight: 64, textAlignVertical: 'top' },
  inputErrorBorder: { borderColor: '#dc2626' },
  errorText: { fontSize: 11, color: '#dc2626', marginTop: 2 },
  dateHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  quickDateRow: { flexDirection: 'row', gap: 6 },
  quickDateChip: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  quickDateText: { fontSize: 11, fontWeight: '600', color: '#0f172a' },
  pickerButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  pickerButtonText: { fontSize: 13, color: '#0f172a', fontWeight: '500' },
  pickerActionLabel: { fontSize: 12, fontWeight: '700', color: '#0284c7' },
  clearTimeBtn: { paddingHorizontal: 6, paddingVertical: 2 },
  clearTimeText: { fontSize: 11, fontWeight: '600', color: '#dc2626' },
  dropdownWrap: { marginTop: 4 },
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  dropdownTriggerText: { fontSize: 13, color: '#0f172a', flex: 1 },
  dropdownPlaceholderText: { color: '#9ca3af' },
  dropdownChevron: { fontSize: 11, color: '#64748b', marginLeft: 8 },
  dropdownModalBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    maxHeight: '70%',
  },
  dropdownModalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  dropdownOptionsScroll: { maxHeight: 280 },
  dropdownOptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  dropdownOptionRowActive: { backgroundColor: '#eff6ff', borderRadius: 6 },
  dropdownOptionText: { fontSize: 13, color: '#1e293b' },
  dropdownOptionTextActive: { fontWeight: '700', color: '#1d4ed8' },
  dropdownCheck: { fontSize: 14, fontWeight: '700', color: '#1d4ed8' },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 14,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#fff',
  },
  cancelBtnText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  confirmBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  confirmBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  remarkBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6, // or use marginLeft: 6 on remarkOnlyBtnText for older RN versions
  },
});