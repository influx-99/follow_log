import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  UIManager,
  LayoutAnimation,
  Platform,
  Linking,
} from 'react-native';

import { AuthStore } from '../store/auth';
import axios from 'axios';
import { BASE_URL } from '../store/url';
import { useIsFocused } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Dropdown } from 'react-native-element-dropdown';

export const HappyCustomer = ({ navigation }) => {
  const isFocused = useIsFocused();
  const [load, setLoad] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [customerList, setCustomerList] = useState([]);

  // --- Pagination States ---
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10); // Standard limit state
  const [hasMore, setHasMore] = useState(true);
  
  // --- Filter States ---
  const [search, setSearch] = useState('');
  const [selectedState, setSelectedState] = useState(null);
  const [stateList, setStateList] = useState([]);
  const [showFilter, setShowFilter] = useState(false);

  // Enable LayoutAnimation for Android
  if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }

  const {
    state: { customConfig, jwt, select_team },
  } = AuthStore;

  const fetchCustomers = async (targetPage = 1, isSearch = false) => {
    if (targetPage === 1) {
      setLoad(true);
    } else {
      setLoadingMore(true);
    }

    const payload = {
      jwt: jwt,
      team_id: select_team,
      page: targetPage,
      limit: limit,
      name_mobile: search,
      state: selectedState,
    };

    if (isSearch) {
      setShowFilter(false);
    }

    try {
      const response = await axios.post(`${BASE_URL}/happyCustomer`, payload, customConfig);

      if (response.data.status === 200) {
        const newCustomers = response.data.customers || [];
        
        if (targetPage === 1) {
          setCustomerList(newCustomers);
        } else {
          setCustomerList(prev => [...prev, ...newCustomers]);
        }

        // Check if more records exist
        if (response.data.has_more !== undefined) {
          setHasMore(response.data.has_more);
        } else {
          setHasMore(newCustomers.length >= limit);
        }

        if (response.data.states) {
          setStateList(response.data.states);
        }

        setPage(targetPage);
      }
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoad(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      setPage(1);
      fetchCustomers(1);
    }
  }, [isFocused]);

  const handleSearchClick = () => {
    setPage(1);
    fetchCustomers(1, true);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      const nextPage = page + 1;
      fetchCustomers(nextPage);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedState(null);
    setPage(1);
    setShowFilter(false);
    
    // Fetch directly with empty search/state
    setLoad(true);
    axios.post(`${BASE_URL}/happyCustomer`, {
      jwt: jwt,
      team_id: select_team,
      page: 1,
      limit: limit,
      name_mobile: '',
      state: null,
    }, customConfig)
    .then(res => {
      if (res.data.status === 200) {
        setCustomerList(res.data.customers || []);
        setHasMore((res.data.customers || []).length >= limit);
      }
    })
    .catch(err => console.error("Clear Filter Error:", err))
    .finally(() => setLoad(false));
  };

  const toggleFilter = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowFilter(!showFilter);
  };

  const makePhoneCall = (phoneNumber) => {
    if (!phoneNumber || phoneNumber === 'N/A') return;
    const cleanNumber = phoneNumber.replace(/[^0-9+]/g, '');
    Linking.openURL(`tel:${cleanNumber}`);
  };

  const isFilterActive = search !== '' || selectedState !== null;

  const renderCustomerItem = ({ item }) => (
    <View style={stylesList.card}>
      <View style={stylesList.cardRow}>
        <Icon name="account" size={20} color="#c31a2f" />
        <Text style={stylesList.customerName}>{item.name || 'N/A'}</Text>
      </View>

      <View style={stylesList.cardRow}>
        <Icon name="map-marker" size={18} color="#666" />
        <Text style={stylesList.cardText}>
          {item.address || 'N/A'}
        </Text>
      </View>

      {/* CLICKABLE MOBILE NUMBER BADGE */}
      <TouchableOpacity 
        style={stylesList.stateBadge} 
        onPress={() => makePhoneCall(item.mobile)}
        activeOpacity={0.7}
      >
        <Icon name="phone" size={12} color="#c31a2f" style={{ marginRight: 3 }} />
        <Text style={stylesList.stateBadgeText}>{item.mobile || 'N/A'}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFooter = () => {
    if (!hasMore || customerList.length === 0) return null;

    return (
      <View style={stylesList.footerContainer}>
        {loadingMore ? (
          <ActivityIndicator size="small" color="#c31a2f" />
        ) : (
          <TouchableOpacity 
            style={stylesList.loadMoreButton} 
            onPress={handleLoadMore}
          >
            <Text style={stylesList.loadMoreText}>Load More</Text>
            <Icon name="chevron-down" size={18} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f5f5' }}>
      {/* HEADER */}
      <View style={stylesList.headerContainer}>
        <View style={stylesList.row}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 5 }}>
            <MaterialIcons name="arrow-back" size={25} color="#000" />
          </TouchableOpacity>

          <View style={stylesList.titleWrapper}>
            <Text style={stylesList.title}>Happy Customers</Text>
          </View>
        </View>
      </View>

      {/* TOGGLE SEARCH FILTER BUTTON */}
      <TouchableOpacity style={stylesList.toggleHeader} onPress={toggleFilter}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Icon name="filter-variant" size={20} color="#c31a2f" />
          <Text style={stylesList.toggleTitle}>Search Customers</Text>
        </View>
        <Icon name={showFilter ? "chevron-up" : "chevron-down"} size={24} color="#666" />
      </TouchableOpacity>

      {/* FILTER PANEL */}
      {showFilter && (
        <View style={stylesList.filterCard}>
          {/* SEARCH BY NAME / MOBILE */}
          <View style={{ marginBottom: 10 }}>
            <TextInput
              style={stylesList.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Search by Name / Mobile"
              placeholderTextColor="#888"
            />
          </View>

          {/* STATE DROPDOWN & BUTTONS */}
          <View style={stylesList.searchClearRow}>
            <Dropdown
              style={stylesList.dropdown}
              placeholderStyle={stylesList.placeholderStyle}
              selectedTextStyle={stylesList.selectedTextStyle}
              itemTextStyle={stylesList.itemTextStyle}
              itemContainerStyle={stylesList.itemContainerStyle}
              containerStyle={stylesList.containerStyle}
              activeColor="#f2f2f2"
              data={stateList}
              labelField="label"
              valueField="value"
              placeholder="Select State"
              value={selectedState}
              onChange={item => setSelectedState(item.value)}
            />

            <TouchableOpacity 
              style={stylesList.searchButton} 
              onPress={handleSearchClick}
            >
              {load ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Icon name="magnify" size={20} color="#fff" />
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              disabled={!isFilterActive}
              style={[stylesList.clearButtonInline, !isFilterActive && { opacity: 0.4 }]}
              onPress={clearFilters}
            >
              <Text style={stylesList.clearButtonText}>Clear</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* CUSTOMERS LIST */}
      {load ? (
        <View style={stylesList.loaderContainer}>
          <ActivityIndicator size="large" color="#c31a2f" />
        </View>
      ) : (
        <FlatList
          data={customerList}
          keyExtractor={(item, index) => item.id ? item.id.toString() : index.toString()}
          renderItem={renderCustomerItem}
          contentContainerStyle={{ padding: 10 }}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            <View style={stylesList.emptyContainer}>
              <Text style={stylesList.emptyText}>No customer records found.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const stylesList = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#fff',
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 12,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleWrapper: {
    flex: 1,
    alignItems: 'center',
    marginLeft: -25,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  toggleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    marginHorizontal: 10,
    marginTop: 8,
    borderRadius: 8,
    elevation: 2,
  },
  toggleTitle: {
    marginLeft: 8,
    fontWeight: '700',
    color: '#333',
    fontSize: 15,
  },
  filterCard: {
    backgroundColor: '#fff',
    padding: 12,
    marginHorizontal: 10,
    marginTop: 5,
    borderRadius: 10,
    elevation: 3,
  },
  searchClearRow: { 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  searchInput: { 
    fontSize: 13, 
    height: 44, 
    borderWidth: 1, 
    borderColor: '#ddd', 
    borderRadius: 8, 
    paddingHorizontal: 10, 
    color: '#000' 
  },
  searchButton: { 
    marginLeft: 6, 
    backgroundColor: '#c31a2f', 
    height: 44, 
    width: 44, 
    borderRadius: 8, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  clearButtonInline: { 
    marginLeft: 6, 
    height: 44, 
    paddingHorizontal: 12, 
    borderRadius: 8, 
    backgroundColor: '#F2F2F2', 
    borderWidth: 1, 
    borderColor: '#ccc', 
    justifyContent: 'center' 
  },
  clearButtonText: { 
    fontSize: 13, 
    fontWeight: '600', 
    color: '#333' 
  },
  card: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
    position: 'relative',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  customerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginLeft: 8,
    paddingRight: 90,
  },
  cardText: {
    fontSize: 13,
    color: '#444',
    marginLeft: 8,
    flexShrink: 1,
  },
  stateBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#ffebee',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stateBadgeText: {
    color: '#c31a2f',
    fontSize: 11,
    fontWeight: 'bold',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#777',
  },
  dropdown: { 
    flex: 1, 
    height: 44, 
    borderColor: '#ddd', 
    borderWidth: 1, 
    borderRadius: 8, 
    paddingHorizontal: 10,
    backgroundColor: '#ffffff',
  },
  placeholderStyle: { 
    fontSize: 13, 
    color: '#555555',
  },
  selectedTextStyle: { 
    fontSize: 13, 
    color: '#000000',
    fontWeight: '500',
  },
  itemTextStyle: {
    fontSize: 13,
    color: '#000000',
  },
  itemContainerStyle: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 0.5,
    borderBottomColor: '#eeeeee',
  },
  containerStyle: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    overflow: 'hidden',
    borderColor: '#cccccc',
    borderWidth: 1,
  },
  footerContainer: {
    paddingVertical: 15,
    alignItems: 'center',
  },
  loadMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#c31a2f',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  loadMoreText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
    marginRight: 4,
  },
});