import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';

import { AuthStore } from '../store/auth';
import axios from 'axios';
import { BASE_URL } from '../store/url';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Icon from 'react-native-vector-icons/Ionicons';

export default function ServiceBox1(props) {
  const [listData, setListData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(2);
  const [text, setText] = useState('');
  const [loaderButton, setLoaderButton] = useState(true);

  const {
    state: { customConfig, jwt, select_tech },
  } = AuthStore;

  const cleanBaseUrl = (BASE_URL || '').replace(/\/+$/, '');

  const getStatusBadgeColor = (status) => {
  switch ((status || '').toLowerCase()) {
    case 'done':
    case 'complete':
      return '#34C759'; // Green
    case 'pending':
      return '#FF9500'; // Orange
    case 'started':
    case 'in progress':
      return '#0284C7'; // Blue
    default:
      return '#8E8E93'; // Neutral gray fallback
  }
};

  useEffect(() => {
    setLoaderButton(true);
    setListData(props.listData || []);
    setOffset(2);
  }, [props.listData]);

  // --- API DATA FETCHING WITH SEARCH & PAGINATION ---
  const getData = (pageNumber = offset, searchQuery = text) => {
    if (loading) return;
    setLoading(true);

    const url = `${cleanBaseUrl}/servicesmore?page=${pageNumber}&jwt=${encodeURIComponent(
      jwt || ''
    )}&tab=${encodeURIComponent(props.tab || '')}&team_id=${encodeURIComponent(
      select_tech ?? ''
    )}&searchtxt=${encodeURIComponent(searchQuery)}`;

    fetch(url)
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson.services && responseJson.services.length > 0) {
          if (pageNumber === 1) {
            setListData(responseJson.services);
            setOffset(2);
          } else {
            setListData((prevData) => [...prevData, ...responseJson.services]);
            setOffset(pageNumber + 1);
          }
          setLoaderButton(responseJson.services.length >= 10);
        } else {
          if (pageNumber === 1) {
            setListData([]);
          }
          setLoaderButton(false);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('API Error:', error);
        setLoading(false);
      });
  };

  // Trigger search on submit
  const handleSearchSubmit = () => {
    setOffset(1);
    getData(1, text);
  };

  // Clear search text & reload full initial list
  const handleClearSearch = () => {
    setText('');
    setOffset(1);
    getData(1, '');
  };

  const confirmDelete = (lead_id) => {
    try {
      const params = JSON.stringify({
        jwt: jwt,
        lead_id: lead_id,
      });

      axios
        .post(`${cleanBaseUrl}/deletelead`, params, customConfig)
        .then((response) => {
          AuthStore.createToast(response.data.message);
          if (response.data.status === 200) {
            const newData = listData.filter((item) => item.lead_id !== lead_id);
            setListData(newData);
          }
        })
        .catch((err) => {
          console.log(err);
        });
    } catch (err) {
      console.log(err);
    }
  };

  const deleteItem = (lead_id) => {
    Alert.alert(
      'Delete',
      'Are you sure you want to delete this list?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'OK', onPress: () => confirmDelete(lead_id) },
      ],
      { cancelable: false }
    );
  };

  const EmptyListMessage = () => {
    return (
      <Text style={styles.emptyListStyle}>
        No data available at the moment!
      </Text>
    );
  };

  const renderFooter = () => {
    return (
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => getData(offset, text)}
          disabled={loading}
          style={styles.loadMoreBtn}
        >
          <Text style={styles.btnText}>Load More</Text>
          {loading ? (
            <ActivityIndicator color="white" style={{ marginLeft: 8 }} />
          ) : null}
        </TouchableOpacity>
      </View>
    );
  };

  const Item = ({ item }) => {
    const locationParts = [item.address, item.city].filter(
      (part) => part && String(part).trim() !== ''
    );
    const serviceDetail = item.details || item.description || '';

    return (
      <View style={styles.cardContainer}>
        {/* Left Section: Primary Data */}
        <View style={styles.leftSection}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() =>
              props.navigation.navigate('ServiceDetail', {
                serviceId: item.service_id,
                pageName: props.pageName,
              })
            }
          >
            {/* 1. Customer Name + Frequency */}
            <View style={styles.nameRow}>
              <Text style={styles.customerNameText} numberOfLines={1}>
                {item.name || '-'}
              </Text>
              {item.frequency ? (
                <Text style={styles.frequencyText}>{item.frequency}</Text>
              ) : null}
            </View>

            {/* 2. Address / Location */}
            <Text style={styles.addressText} numberOfLines={1}>
              📍 {locationParts.length > 0 ? locationParts.join(', ') : '-'}
            </Text>

            {/* 3. Service */}
            <View style={styles.headerRow}>
              <Text style={styles.serviceTitle} numberOfLines={1}>
                {item.service || '-'}
              </Text>
            </View>

            {/* 4. Service Detail */}
            {serviceDetail && String(serviceDetail).trim() !== '' ? (
              <Text style={styles.detailText} numberOfLines={2}>
                {serviceDetail}
              </Text>
            ) : null}

            {/* Timeline Strip */}
            <View style={styles.timelineStrip}>
              <View style={styles.timeItem}>
                {item.service_start ? (
                  <>
                    <Text style={styles.timeLabel}>START</Text>
                    <Text style={styles.timeValue}>{item.service_start}</Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.timeLabel}>DATE</Text>
                    <Text style={styles.timeValue}>{item.service_date || '-'}</Text>
                  </>
                )}
              </View>

              {item.service_done ? (
                <>
                  <View style={styles.verticalDivider} />
                  <View style={styles.timeItem}>
                    <Text style={styles.timeLabel}>DONE</Text>
                    <Text style={styles.timeValue}>{item.service_done}</Text>
                  </View>
                </>
              ) : null}
            </View>
          </TouchableOpacity>
        </View>

        {/* Right Section: Status & Actions */}
        <View style={styles.rightSection}>
          <View
            style={[
              styles.statusBadge,
               { backgroundColor: getStatusBadgeColor(item.status) },
            ]}
          >
            <Text style={styles.statusText}>{item.status}</Text>
          </View>

          <Text
            style={[
              styles.paidText,
              { color: item.stage === 'Paid' ? '#34C759' : '#FF3B30' },
            ]}
          >
            {item.stage}
          </Text>

          <View style={styles.actionRow}>
            {item.allow_mobile === '1' && item.mobile ? (
              <>
                <TouchableOpacity onPress={() => Linking.openURL('tel:' + item.mobile)}>
                  <Icon name="call" size={22} color="#007AFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    Linking.openURL('whatsapp://send?phone=91' + item.mobile)
                  }
                >
                  <Icon name="logo-whatsapp" size={22} color="#34C759" />
                </TouchableOpacity>
              </>
            ) : null}
            <TouchableOpacity
              onPress={() =>
                props.navigation.navigate('ServiceDetail', {
                  serviceId: item.service_id,
                  pageName: props.pageName,
                })
              }
            >
              <Icon name="chevron-forward-circle" size={26} color="#48484A" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingHorizontal: 0 }}>
        <FlatList
          data={listData}
          keyExtractor={(item, index) =>
            item.service_id ? `${item.service_id}-${index}` : index.toString()
          }
          renderItem={({ item }) => <Item item={item} />}
          ListHeaderComponent={
            <View style={styles.searchSection}>
              <View style={styles.searchBar}>
                <TextInput
                  placeholder="Search..."
                  placeholderTextColor="#8E8E93"
                  style={styles.searchInput}
                  value={text}
                  onChangeText={setText}
                  onSubmitEditing={handleSearchSubmit}
                  returnKeyType="search"
                />

                {text.length > 0 && (
                  <TouchableOpacity
                    style={styles.actionIconButton}
                    onPress={handleClearSearch}
                    activeOpacity={0.7}
                  >
                    <Icon name="close-circle" size={20} color="#8E8E93" />
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.actionIconButton}
                  onPress={handleSearchSubmit}
                  activeOpacity={0.7}
                >
                  {loading && offset === 1 ? (
                    <ActivityIndicator size="small" color="#007AFF" />
                  ) : (
                    <Icon name="search" size={22} color="#007AFF" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          }
          ListEmptyComponent={EmptyListMessage}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          removeClippedSubviews={true}
          ListFooterComponent={
            listData.length >= 10 && loaderButton === true ? renderFooter : null
          }
          contentContainerStyle={{ paddingBottom: 70 }}
        />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  footer: {
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  loadMoreBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#800000',
    borderRadius: 6,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: {
    color: 'white',
    fontSize: 15,
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
  },
  emptyListStyle: {
    padding: 50,
    fontSize: 16,
    textAlign: 'center',
    color: '#000000',
    fontFamily: 'Poppins-Regular',
  },

  // --- SEARCH BAR SECTION ---
  searchSection: {
    marginHorizontal: 6,
    marginTop: 8,
    marginBottom: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingLeft: 12,
    paddingRight: 4,
    height: 46,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#000',
    paddingVertical: 0,
  },
  actionIconButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // --- CARD SECTION ---
  cardContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 6,
    marginVertical: 4,
    borderRadius: 10,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  leftSection: {
    flex: 1,
    paddingRight: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  customerNameText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#007AFF',
    fontFamily: 'Poppins-SemiBold',
  },
  frequencyText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#007AFF',
    backgroundColor: '#E5F1FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    marginLeft: 8,
  },
  addressText: {
    fontSize: 11,
    color: '#8E8E93',
    fontWeight: '500',
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  serviceTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1C1C1E',
    flex: 1,
  },
  detailText: {
    fontSize: 11,
    color: '#4B5563',
    marginTop: 4,
    fontFamily: 'Poppins-Regular',
  },
  timelineStrip: {
    flexDirection: 'row',
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 6,
    marginTop: 8,
    alignItems: 'center',
  },
  timeItem: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#8E8E93',
    letterSpacing: 0.5,
  },
  timeValue: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  verticalDivider: {
    width: 1,
    height: 15,
    backgroundColor: '#D1D1D6',
    marginHorizontal: 8,
  },
  rightSection: {
    width: 95,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderLeftWidth: 1,
    borderLeftColor: '#F2F2F7',
    paddingLeft: 10,
    minHeight: 80,
  },
  statusBadge: {
    width: '100%',
    paddingVertical: 4,
    borderRadius: 7,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFF',
    textTransform: 'uppercase',
  },
  paidText: {
    fontSize: 11,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 'auto',
  },
});