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
  Modal,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';

import { AuthStore } from '../store/auth';
import axios from 'axios';
import { BASE_URL } from '../store/url';
import { useIsFocused } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { WebView } from 'react-native-webview';
import Share from 'react-native-share';
import ReactNativeBlobUtil from 'react-native-blob-util';

const { width, height } = Dimensions.get('window');

export const Quotations = ({ navigation }) => {
  const isFocused = useIsFocused();
  const [load, setLoad] = useState(false);

  // Data stores
  const [masterList, setMasterList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [searchText, setSearchText] = useState('');

  // --- PDF Modal States ---
  const [pdfModalVisible, setPdfModalVisible] = useState(false);
  const [selectedPdfUrl, setSelectedPdfUrl] = useState(''); // URL loaded inside WebView
  const [rawPdfUrl, setRawPdfUrl] = useState('');           // Original PDF URL for download & share
  const [selectedPdfTitle, setSelectedPdfTitle] = useState('');
  const [sharingPdf, setSharingPdf] = useState(false);

  const {
    state: { customConfig, jwt, select_team },
  } = AuthStore;

  // 1. Fetch all records once from API
  const fetchQuotations = async () => {
    setLoad(true);
    const payload = {
      jwt: jwt,
      team_id: select_team,
    };

    try {
      const response = await axios.post(`${BASE_URL}/quotations`, payload, customConfig);

      if (response.data.status === 200) {
        const data = response.data.quotations || [];
        setMasterList(data);
        setFilteredList(data);
      }
    } catch (err) {
      console.error('Fetch Quotations Error:', err);
    } finally {
      setLoad(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchQuotations();
    }
  }, [isFocused]);

  // 2. Client-side search logic (filters in memory)
  const handleSearch = (text) => {
    setSearchText(text);

    if (text.trim() === '') {
      setFilteredList(masterList);
      return;
    }

    const query = text.toLowerCase().trim();
    const filtered = masterList.filter((item) => {
      const labelMatch = item.label ? item.label.toLowerCase().includes(query) : false;
      const docMatch = item.document ? item.document.toLowerCase().includes(query) : false;
      return labelMatch || docMatch;
    });

    setFilteredList(filtered);
  };

  const clearSearch = () => {
    setSearchText('');
    setFilteredList(masterList);
  };

  // 3. Open PDF modal
  const openPdfViewer = (pdfUrl, label) => {
    if (!pdfUrl) {
      Alert.alert('Unavailable', 'PDF URL is not available for this quotation.');
      return;
    }

    const formattedUrl =
      Platform.OS === 'android'
        ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(pdfUrl)}`
        : pdfUrl;

    setRawPdfUrl(pdfUrl);
    setSelectedPdfUrl(formattedUrl);
    setSelectedPdfTitle(label || 'Quotation Document');
    setPdfModalVisible(true);
  };

  // 4. Download PDF locally and share attached file to WhatsApp (with share-sheet fallback)
  const sharePdfOnWhatsApp = async (pdfUrl = rawPdfUrl, title = selectedPdfTitle) => {
    if (!pdfUrl) {
      Alert.alert('Error', 'PDF URL is missing.');
      return;
    }

    setSharingPdf(true);
    try {
      const safeFileName = `${(title || 'quotation').replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
      const localPath = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${safeFileName}`;

      const exists = await ReactNativeBlobUtil.fs.exists(localPath);
      if (exists) {
        await ReactNativeBlobUtil.fs.unlink(localPath);
      }

      // If your PDF endpoint needs auth headers, pass them as the 3rd argument:
      // { Authorization: `Bearer ${jwt}` }
      const res = await ReactNativeBlobUtil.config({
        fileCache: true,
        path: localPath,
      }).fetch('GET', pdfUrl);

      const filePath = res.path();
      const fileUri = Platform.OS === 'android' ? `file://${filePath}` : filePath;

      const shareOptions = {
        title: title || 'Quotation PDF',
        message: `Quotation: ${title || 'Quotation Document'}`,
        url: fileUri,
        type: 'application/pdf',
        filename: safeFileName,
      };

      try {
        await Share.shareSingle({
          ...shareOptions,
          social: Share.Social.WHATSAPP,
        });
      } catch (singleErr) {
        const errMsg = String(singleErr?.message || '');
        if (errMsg.toLowerCase().includes('cancel') || errMsg.toLowerCase().includes('did not share')) {
          return;
        }
        // Fallback to native share sheet so the user can pick WhatsApp or WhatsApp Business
        await Share.open(shareOptions);
      }
    } catch (err) {
      const errMsg = String(err?.message || '');
      if (errMsg.toLowerCase().includes('cancel') || errMsg.toLowerCase().includes('did not share')) {
        return;
      }
      console.error('WhatsApp PDF Share Error:', err);
      Alert.alert(
        'Unable to Share',
        'Could not download or attach the PDF. Please verify the PDF link and try again.'
      );
    } finally {
      setSharingPdf(false);
    }
  };

  const renderQuotationItem = ({ item }) => (
    <View style={stylesList.card}>
      <View style={stylesList.cardContent}>
        <Icon name="file-document-outline" size={24} color="#c31a2f" />
        <View style={stylesList.textWrapper}>
          <Text style={stylesList.labelTitle}>{item.label || 'Untitled Quotation'}</Text>
          {item.add_date && (
            <Text style={stylesList.dateText}>Date: {item.add_date}</Text>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={stylesList.pdfButton}
        onPress={() => openPdfViewer(item.pdf_url, item.label)}
      >
        <Icon name="file-pdf-box" size={20} color="#fff" />
        <Text style={stylesList.pdfButtonText}>View PDF</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f5f5f5' }}>
      {/* HEADER */}
      <View style={stylesList.headerContainer}>
        <View style={stylesList.row}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 5 }}>
            <MaterialIcons name="arrow-back" size={25} color="#000" />
          </TouchableOpacity>

          <View style={stylesList.titleWrapper}>
            <Text style={stylesList.title}>Quotations</Text>
          </View>
        </View>
      </View>

      {/* IN-APP INSTANT SEARCH BAR */}
      <View style={stylesList.searchContainer}>
        <View style={stylesList.searchBox}>
          <Icon name="magnify" size={20} color="#666" style={{ marginRight: 8 }} />
          <TextInput
            style={stylesList.searchInput}
            placeholder="Search by Label..."
            placeholderTextColor="#888"
            value={searchText}
            onChangeText={handleSearch}
          />
          {searchText !== '' && (
            <TouchableOpacity onPress={clearSearch}>
              <Icon name="close-circle" size={18} color="#888" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* QUOTATION LIST */}
      {load ? (
        <View style={stylesList.loaderContainer}>
          <ActivityIndicator size="large" color="#c31a2f" />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
          renderItem={renderQuotationItem}
          contentContainerStyle={{ padding: 10 }}
          ListEmptyComponent={
            <View style={stylesList.emptyContainer}>
              <Text style={stylesList.emptyText}>No matching quotations found.</Text>
            </View>
          }
        />
      )}

      {/* PDF POPUP MODAL */}
      <Modal
        visible={pdfModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setPdfModalVisible(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
          <View style={stylesList.modalHeader}>
            <Text style={stylesList.modalTitle} numberOfLines={1}>
              {selectedPdfTitle}
            </Text>

            <View style={stylesList.modalActions}>
              <TouchableOpacity
                style={stylesList.whatsappButton}
                onPress={() => sharePdfOnWhatsApp()}
                disabled={sharingPdf}
              >
                {sharingPdf ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Icon name="whatsapp" size={18} color="#fff" />
                    <Text style={stylesList.whatsappButtonText}>Share</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setPdfModalVisible(false)}
                style={stylesList.closeButton}
              >
                <MaterialIcons name="close" size={26} color="#000" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <WebView
              source={{ uri: selectedPdfUrl }}
              startInLoadingState={true}
              renderLoading={() => (
                <View style={stylesList.pdfLoader}>
                  <ActivityIndicator size="large" color="#c31a2f" />
                </View>
              )}
            />
          </View>
        </SafeAreaView>
      </Modal>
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
  searchContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingBottom: 10,
    elevation: 1,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#000',
    paddingVertical: 0,
  },
  card: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textWrapper: {
    marginLeft: 10,
    flex: 1,
  },
  labelTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000',
  },
  dateText: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  pdfButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#c31a2f',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginLeft: 10,
  },
  pdfButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#777',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
    marginRight: 10,
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D366',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginRight: 8,
    minWidth: 72,
    justifyContent: 'center',
  },
  whatsappButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  closeButton: {
    padding: 4,
  },
  pdfLoader: {
    position: 'absolute',
    top: height / 2 - 50,
    left: width / 2 - 25,
  },
});