import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';

import ServiceBox1 from '../components/ServiceBox1';
import { AuthStore } from '../store/auth';
import axios from 'axios';
import { BASE_URL } from '../store/url';
import { useIsFocused } from '@react-navigation/native';

export const PendingService = ({ navigation, route }) => {
  const { titleShown } = route?.params ?? {};

  const isFocused = useIsFocused();
  const [load, setLoad] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [listData, setListData] = useState([]);

  const {
    state: { customConfig, jwt, select_tech },
  } = AuthStore;

  const chooseMessage = (message) => {};

  const fetchPendingServices = useCallback(
    async (isPullRefresh = false) => {
      if (!jwt) {
        setLoad(false);
        setRefreshing(false);
        return;
      }

      if (!isPullRefresh) {
        setLoad(true);
      }

      try {
        const cleanBaseUrl = BASE_URL.replace(/\/+$/, '');
        const params = JSON.stringify({
          jwt: jwt,
          team_id: select_tech,
          tab: 'pending',
        });

        const response = await axios.post(
          `${cleanBaseUrl}/services`,
          params,
          customConfig
        );

        if (response.data && response.data.status === 200) {
          setListData(response.data.services || []);
        }
      } catch (err) {
        console.log('Error fetching pending services:', err);
      } finally {
        setLoad(false);
        setRefreshing(false);
      }
    },
    [jwt, select_tech, customConfig]
  );

  useEffect(() => {
    if (isFocused) {
      fetchPendingServices(false);
    }
  }, [isFocused, route, fetchPendingServices]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPendingServices(true);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
        {titleShown !== 0 && (
          <View style={styles.headerBox}>
            <Text style={styles.titleForm}>Pending Jobs</Text>
          </View>
        )}

        {load ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color="#000" />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            <ServiceBox1
              listData={listData}
              tab="pending"
              chooseMessage={chooseMessage}
              navigation={navigation}
            />
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerBox: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 12,
  },
  titleForm: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    fontFamily: 'Poppins-SemiBold',
  },
  loaderBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

const stylesList = StyleSheet.create({
  switch: {
    flexDirection: 'row',
    paddingTop: 10,
  },
  switchBtn: {
    flex: 1,
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomColor: '#ccc',
    borderBottomWidth: 2,
  },
  switchBtnSelected: {
    flex: 1,
    alignItems: 'center',
    borderBottomColor: '#000',
    borderBottomWidth: 2,
    paddingBottom: 10,
  },
  switchText: {
    fontFamily: 'Poppins-Regular',
    color: '#808080',
  },
  switchTextSelected: {
    fontFamily: 'Poppins-SemiBold',
    color: '#000',
    fontWeight: '700',
  },
});