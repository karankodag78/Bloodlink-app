/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  User,
  Filter,
  PlusCircle,
  Heart,
  FileText,
  Info,
  Lock,
  Unlock,
  Search,
  Building2,
  Activity,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Check,
  X,
  Droplets,
  Share2,
  Award,
  ArrowRight,
  LogOut,
  LogIn,
  Globe,
  CheckCircle,
  Download,
  Radar,
  Copy,
  Radio,
  Upload,
  Camera,
  Loader2,
  Truck,
  Zap,
  MessageSquare,
  Send
} from 'lucide-react';

// Types
export type BloodGroupType = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-' | 'Oh' | 'Rh-null';

export interface Donor {
  id: string;
  donorCode: string; // e.g. "DNR-4821"
  name: string;
  age: number;
  bloodGroup: BloodGroupType;
  city: 'Navi Mumbai' | 'Mumbai' | 'Thane' | 'Pune';
  lastDonationDate: string; // YYYY-MM-DD
  distanceKm: number;
  verificationStatus: 'ID Verified' | 'Verification Pending';
  donationHistory: { date: string; hospital: string; units: number }[];
  isAvailable: boolean;
  aadhaarToken: string;
  maskedAadhaar: string;
  criticalOptIn?: boolean;
  bloodReportName?: string;
  bloodReportDate?: string;
  bloodReportDataUrl?: string;
  bloodReportStatus?: 'Lab Verified' | 'Pending Upload';
}

export interface EmergencyRequest {
  id: string;
  patientName: string;
  bloodGroup: BloodGroupType;
  component: 'Whole Blood' | 'Packed RBC' | 'Platelets';
  unitsNeeded: number;
  unitsPledged: number;
  hospital: string;
  hospitalAddress: string;
  hospitalDeskPhone: string;
  requiredBy: string;
  timestamp: string;
  verificationStatus: 'Hospital-Verified Request' | 'Verification Pending' | 'Pending Blood Bank Phone Confirmation';
  contactPerson: string;
  contactPhone: string;
  requisitionNumber: string;
  requisitionSlipName?: string;
  requisitionSlipDataUrl?: string;
  ocrStampDetected?: boolean;
  status: 'Active' | 'Fulfilled' | 'Closed';
  spamReports: number;
  postedByUserId?: string;
  radiusKm?: number;
}

export interface Pledge {
  id: string;
  requestId: string;
  donorId?: string;
  donorCode: string;
  donorName: string;
  bloodGroup: string;
  status: 'Hospital Gate Pass Issued' | 'Completed';
  arrivalStatus?: 'Pledged' | 'On the Way (ETA 20m)' | 'Arrived at Blood Bank'; // Feature 2
  pledgedAt: string;
  hospitalName: string;
  hospitalDeskPhone: string;
  passcode: string;
  safetyChecklist: {
    weightOver50: boolean;
    hemoglobinOver125: boolean;
    noFeverOrAntibiotics: boolean;
  };
}

export interface CurrentUser {
  role: 'donor' | 'hospital';
  id: string;
  name: string;
  code?: string;
  bloodGroup?: string;
  hospitalName?: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderRole: 'donor' | 'hospital';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  requestId: string;
  requestTitle: string;
  donorId: string;
  donorCode: string;
  hospitalName: string;
  requisitionNumber: string;
  status: 'Active' | 'Completed' | 'Closed';
  lastMessageTime: string;
  unreadCount: number;
}

export interface BloodBankStockItem {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
  phone: string;
  stock: Record<BloodGroupType, { wholeBlood: number; packedRbc: number; platelets: number }>;
}

const initialBloodBankStock: BloodBankStockItem[] = [
  {
    id: 'bb-1',
    name: 'NMMC Blood Bank Vashi',
    address: 'Sector 10, Vashi, Navi Mumbai',
    distanceKm: 1.4,
    phone: '+91 22 2782 1102',
    stock: {
      'O+': { wholeBlood: 3, packedRbc: 5, platelets: 2 },
      'O-': { wholeBlood: 1, packedRbc: 2, platelets: 0 },
      'A+': { wholeBlood: 4, packedRbc: 6, platelets: 3 },
      'A-': { wholeBlood: 0, packedRbc: 1, platelets: 1 },
      'B+': { wholeBlood: 5, packedRbc: 8, platelets: 4 },
      'B-': { wholeBlood: 1, packedRbc: 2, platelets: 0 },
      'AB+': { wholeBlood: 2, packedRbc: 3, platelets: 1 },
      'AB-': { wholeBlood: 1, packedRbc: 1, platelets: 0 },
      'Oh': { wholeBlood: 1, packedRbc: 1, platelets: 1 },
      'Rh-null': { wholeBlood: 0, packedRbc: 0, platelets: 0 }
    }
  },
  {
    id: 'bb-2',
    name: 'DY Patil Blood Centre Nerul',
    address: 'Sector 7, Nerul, Navi Mumbai',
    distanceKm: 0.8,
    phone: '+91 22 2770 5000',
    stock: {
      'O+': { wholeBlood: 4, packedRbc: 7, platelets: 3 },
      'O-': { wholeBlood: 2, packedRbc: 3, platelets: 1 },
      'A+': { wholeBlood: 5, packedRbc: 9, platelets: 4 },
      'A-': { wholeBlood: 1, packedRbc: 2, platelets: 1 },
      'B+': { wholeBlood: 6, packedRbc: 10, platelets: 5 },
      'B-': { wholeBlood: 2, packedRbc: 2, platelets: 1 },
      'AB+': { wholeBlood: 3, packedRbc: 4, platelets: 2 },
      'AB-': { wholeBlood: 0, packedRbc: 1, platelets: 0 },
      'Oh': { wholeBlood: 0, packedRbc: 0, platelets: 0 },
      'Rh-null': { wholeBlood: 0, packedRbc: 0, platelets: 0 }
    }
  },
  {
    id: 'bb-3',
    name: 'MGM Blood Bank Vashi',
    address: 'Sector 1, Vashi, Navi Mumbai',
    distanceKm: 2.9,
    phone: '+91 22 2784 0000',
    stock: {
      'O+': { wholeBlood: 2, packedRbc: 4, platelets: 1 },
      'O-': { wholeBlood: 0, packedRbc: 1, platelets: 0 },
      'A+': { wholeBlood: 3, packedRbc: 5, platelets: 2 },
      'A-': { wholeBlood: 1, packedRbc: 1, platelets: 0 },
      'B+': { wholeBlood: 4, packedRbc: 6, platelets: 3 },
      'B-': { wholeBlood: 0, packedRbc: 1, platelets: 0 },
      'AB+': { wholeBlood: 1, packedRbc: 2, platelets: 1 },
      'AB-': { wholeBlood: 0, packedRbc: 0, platelets: 0 },
      'Oh': { wholeBlood: 0, packedRbc: 0, platelets: 0 },
      'Rh-null': { wholeBlood: 0, packedRbc: 0, platelets: 0 }
    }
  },
  {
    id: 'bb-4',
    name: 'Apollo Blood Bank Belapur',
    address: 'Sector 23, CBD Belapur, Navi Mumbai',
    distanceKm: 4.2,
    phone: '+91 22 3350 3350',
    stock: {
      'O+': { wholeBlood: 5, packedRbc: 8, platelets: 4 },
      'O-': { wholeBlood: 2, packedRbc: 3, platelets: 2 },
      'A+': { wholeBlood: 6, packedRbc: 10, platelets: 5 },
      'A-': { wholeBlood: 2, packedRbc: 3, platelets: 1 },
      'B+': { wholeBlood: 7, packedRbc: 12, platelets: 6 },
      'B-': { wholeBlood: 1, packedRbc: 3, platelets: 1 },
      'AB+': { wholeBlood: 4, packedRbc: 6, platelets: 3 },
      'AB-': { wholeBlood: 1, packedRbc: 2, platelets: 1 },
      'Oh': { wholeBlood: 0, packedRbc: 0, platelets: 0 },
      'Rh-null': { wholeBlood: 0, packedRbc: 0, platelets: 0 }
    }
  }
];

// Translation Dictionary for English, Hindi, and Marathi
const translations: Record<string, Record<'en' | 'hi' | 'mr', string>> = {
  helpline: {
    en: '24/7 Blood Helpline: 104 | +91 22-2770-4800',
    hi: '24/7 रक्त हेल्पलाइन: 104 | +91 22-2770-4800',
    mr: '२४/७ रक्त हेल्पलाईन: १०४ | +९१ २२-२७७०-४८००'
  },
  sbtcVerified: {
    en: 'State Blood Transfusion Council Verified',
    hi: 'राज्य रक्त पारवहन परिषद सत्यापित',
    mr: 'राज्य रक्त संक्रमण परिषद सत्यापित'
  },
  brandTitle: {
    en: 'BloodLink',
    hi: 'ब्लडलिंक',
    mr: 'ब्लडलिंक'
  },
  brandSlogan: {
    en: 'Connecting Bloodlines to Save Lifelines.',
    hi: 'रक्त के रिश्तों को जोड़कर जीवनरेखा बचाएं।',
    mr: 'रक्ताचे नाते जोडून जीवनरेषा वाचवूया.'
  },
  navHome: {
    en: 'Overview',
    hi: 'अवलोकन',
    mr: 'पुनरावलोकन'
  },
  navRequests: {
    en: 'Emergency Requests',
    hi: 'आपातकालीन अनुरोध',
    mr: 'आपत्कालीन विनंत्या'
  },
  navDirectory: {
    en: 'Available Donors',
    hi: 'उपलब्ध दाता',
    mr: 'उपलब्ध रक्तदाते'
  },
  navPasses: {
    en: 'My Gate Passes',
    hi: 'मेरे गेट पास',
    mr: 'माझे गेट पास'
  },
  myGatePasses: {
    en: 'My Hospital Gate Passes',
    hi: 'मेरे अस्पताल गेट पास',
    mr: 'माझे रुग्णालय गेट पास'
  },
  navDesk: {
    en: 'Hospital Verification Desk',
    hi: 'अस्पताल सत्यापन डेस्क',
    mr: 'रुग्णालय सत्यापन डेस्क'
  },
  loginRegister: {
    en: 'Sign In / Register',
    hi: 'साइन इन / रजिस्टर',
    mr: 'साइन इन / नोंदणी'
  },
  postRequest: {
    en: 'Post Urgent Request',
    hi: 'तत्काल अनुरोध पोस्ट करें',
    mr: 'तातडीची विनंती पोस्ट करा'
  },
  unitsNeeded: {
    en: 'Units Needed:',
    hi: 'आवश्यक यूनिट:',
    mr: 'आवश्यक युनिट:'
  },
  requiredBy: {
    en: 'Required By:',
    hi: 'कब तक चाहिए:',
    mr: 'केव्हापर्यंत हवे:'
  },
  pledgeToDonate: {
    en: 'Pledge to Donate',
    hi: 'दान करने का संकल्प लें',
    mr: 'दान करण्याची प्रतिज्ञा करा'
  },
  viewHistory: {
    en: 'View History',
    hi: 'इतिहास देखें',
    mr: 'इतिहास पहा'
  },
  details: {
    en: 'View Details',
    hi: 'विवरण देखें',
    mr: 'तशील पहा'
  },
  searchPlaceholder: {
    en: 'Search donors or hospitals...',
    hi: 'दाता या अस्पताल खोजें...',
    mr: 'रक्तदाते किंवा रुग्णालये शोधा...'
  },
  allBloodGroups: {
    en: 'Blood Group (All)',
    hi: 'रक्त समूह (सभी)',
    mr: 'रक्त गट (सर्व)'
  },
  allCities: {
    en: 'City (All)',
    hi: 'शहर (सभी)',
    mr: 'शहर (सर्व)'
  },
  hospitalVerifiedReq: {
    en: 'Hospital Verified',
    hi: 'अस्पताल सत्यापित',
    mr: 'रुग्णालय सत्यापित'
  },
  verificationPending: {
    en: 'Slip Scanned • Pending Confirmation',
    hi: 'पर्ची स्कैन की गई • पुष्टि लंबित',
    mr: 'पावती स्कॅन केली • पुष्टीकरण प्रलंबित'
  },
  eligibleNow: {
    en: 'Eligible Now',
    hi: 'दान के लिए पात्र',
    mr: 'पात्र'
  },
  eligibleOn: {
    en: 'Eligible on',
    hi: 'पात्र तिथि',
    mr: 'पात्र तारीख'
  },
  donorLoginRegTab: {
    en: 'Donor Portal',
    hi: 'दाता पोर्टल',
    mr: 'रक्तदाता पोर्टल'
  },
  patientHospitalLoginTab: {
    en: 'Hospital Portal',
    hi: 'अस्पताल पोर्टल',
    mr: 'रुग्णालय पोर्टल'
  },
  quickDemoLogin: {
    en: 'Quick Demo Access',
    hi: 'त्वरित डेमो एक्सेस',
    mr: 'त्वरित डेमो प्रवेश'
  },
  quickDemoDonorBtn: {
    en: 'Demo Donor: Rahul Sharma (O-)',
    hi: 'डेमो दाता: राहुल शर्मा (O-)',
    mr: 'डेमो रक्तदाता: राहुल शर्मा (O-)'
  },
  quickDemoHospBtn: {
    en: 'Demo Hospital: DY Patil Blood Bank (Nerul)',
    hi: 'डेमो अस्पताल: डीवाय पाटिल ब्लड बैंक (नेरुल)',
    mr: 'डेमो रुग्णालय: डीवाय पाटील ब्लड बँक (नेरुल)'
  },
  fullName: {
    en: 'Full Name *',
    hi: 'पूरा नाम *',
    mr: 'पूर्ण नाव *'
  },
  age18Plus: {
    en: 'Age * (18+)',
    hi: 'आयु * (18+)',
    mr: 'वय * (१८+)'
  },
  bloodGroup: {
    en: 'Blood Group *',
    hi: 'रक्त समूह *',
    mr: 'रक्त गट *'
  },
  city: {
    en: 'City *',
    hi: 'शहर *',
    mr: 'शहर *'
  },
  aadhaarVid12: {
    en: '12-Digit Aadhaar / VID *',
    hi: '12-अंकों का आधार / VID *',
    mr: '१२-अंकी आधार / VID *'
  },
  mobileVault: {
    en: 'Mobile Number (Private Vault) *',
    hi: 'मोबाइल नंबर (प्राइवेट वॉल्ट) *',
    mr: 'मोबाईल नंबर (प्रायव्हेट व्हॉल्ट) *'
  },
  dpdpConsentText: {
    en: 'I consent to one-way cryptographic verification to prevent unsafe duplicate donations. Raw Aadhaar is never stored.',
    hi: 'मैं असुरक्षित डुप्लीकेट दान को रोकने के लिए वन-वे क्रिप्टोग्राफिक सत्यापन की सहमति देता हूँ। मूल आधार कभी संग्रहीत नहीं किया जाता है।',
    mr: 'असुरक्षित डुप्लिकेट रक्तदान रोखण्यासाठी मी वन-वे क्रिप्टोग्राफिक पडताळणीस सहमती देतो. मूळ आधार कधीही साठवला जात नाही.'
  },
  registerSecureDonorAccount: {
    en: 'Register Secure Donor Account',
    hi: 'सुरक्षित दाता खाता पंजीकृत करें',
    mr: 'सुरक्षित रक्तदाता खाते नोंदवा'
  },
  mandatorySafetyChecklist: {
    en: 'Mandatory Medical Safety Checklist',
    hi: 'अनिवार्य चिकित्सा सुरक्षा चेकलिस्ट',
    mr: 'सक्तीची वैद्यकीय सुरक्षा चेकलिस्ट'
  },
  weightCheck: {
    en: 'My current weight is greater than 50 kg.',
    hi: 'मेरा वर्तमान वजन 50 किलो से अधिक है।',
    mr: 'माझे सध्याचे वजन ५० किलोपेक्षा जास्त आहे.'
  },
  hemoCheck: {
    en: 'My Hemoglobin is estimated > 12.5 g/dL.',
    hi: 'मेरा हीमोग्लोबिन अनुमानित > 12.5 g/dL है।',
    mr: 'माझे हिमोग्लोबिन अंदाजे > १२.५ g/dL आहे.'
  },
  feverCheck: {
    en: 'No fever, cold, or antibiotics taken in the last 14 days.',
    hi: 'पिछले 14 दिनों में कोई बुखार, सर्दी या एंटीबायोटिक्स नहीं ली गई है।',
    mr: 'गेल्या १४ दिवसांत कोणतीही ताप, सर्दी किंवा अँटिबायोटिक्स घेतलेले नाही.'
  },
  generateGatePass: {
    en: 'Generate Hospital Gate Pass',
    hi: 'अस्पताल गेट पास जेनरेट करें',
    mr: 'रुग्णालय गेट पास तयार करा'
  },
  verifiedHospitalGatePass: {
    en: 'Verified Hospital Gate Pass',
    hi: 'सत्यापित अस्पताल गेट पास',
    mr: 'सत्यापित रुग्णालय गेट पास'
  },
  uniquePasscode: {
    en: 'Unique Passcode',
    hi: 'अद्वितीय पासकोड',
    mr: 'युनिक पासकोड'
  },
  inbox: {
    en: 'Inbox',
    hi: 'इनबॉक्स',
    mr: 'इनबॉक्स'
  },
  passes: {
    en: 'Passes',
    hi: 'पास',
    mr: 'पास'
  },
  myProfile: {
    en: 'My Profile',
    hi: 'मेरी प्रोफाइल',
    mr: 'माझे प्रोफाइल'
  },
  logout: {
    en: 'Logout',
    hi: 'लॉग आउट',
    mr: 'बाहेर पडा'
  },
  nearbyStock: {
    en: 'Nearby Stock (e-RaktKosh)',
    hi: 'आसपास का स्टॉक (ई-रक्तकोश)',
    mr: 'जवळील साठा (ई-रक्तकोश)'
  },
  mapRadarView: {
    en: 'Map Radar View',
    hi: 'मानचित्र रडार दृश्य',
    mr: 'नकाशा रडार दृश्य'
  },
  listView: {
    en: 'List View',
    hi: 'सूची दृश्य',
    mr: 'यादी दृश्य'
  },
  rareBombayNotice: {
    en: 'Rare Bombay Blood Group (Oh) Clinical Notice',
    hi: 'दुर्लभ बॉम्बे ब्लड ग्रुप (Oh) चिकित्सीय सूचना',
    mr: 'दुर्मिळ बॉम्बे ब्लड ग्रुप (Oh) वैद्यकीय सूचना'
  },
  rareBombayNoticeDesc: {
    en: 'Bombay (Oh) patients lack the H-antigen and cannot safely receive standard O-negative or O-positive blood. Strict matching against registered Bombay donors is enforced.',
    hi: 'बॉम्बे (Oh) रोगियों में H-एंटीजन की कमी होती है और वे सुरक्षित रूप से मानक O-नेगेटिव या O-पॉजिटिव रक्त प्राप्त नहीं कर सकते हैं। पंजीकृत बॉम्बे दाताओं के खिलाफ सख्त मिलान लागू किया जाता है।',
    mr: 'बॉम्बे (Oh) रुग्णांमध्ये एच-अँटीजेन नसतो आणि ते सुरक्षितपणे मानक ओ-नेगेटिव्ह किंवा ओ-पॉझिटिव्ह रक्त घेऊ शकत नाहीत. नोंदणीकृत बॉम्बे रक्तदात्यांशी काटेकोर जुळवाजुळव करणे अनिवार्य आहे.'
  },
  shareSos: {
    en: 'Share SOS',
    hi: 'एसओएस साझा करें',
    mr: 'SOS शेअर करा'
  },
  callBloodBank: {
    en: 'Call Blood Bank',
    hi: 'ब्लड बैंक को कॉल करें',
    mr: 'ब्लड बँकेला कॉल करा'
  },
  whatsappDesk: {
    en: 'WhatsApp Desk',
    hi: 'व्हाट्सएप डेस्क',
    mr: 'व्हाट्सएप डेस्क'
  },
  fastGuestMode: {
    en: 'Fast Guest Mode • No Account Required',
    hi: 'फास्ट गेस्ट मोड • खाते की आवश्यकता नहीं',
    mr: 'फास्ट गेस्ट मोड • खाते आवश्यक नाही'
  },
  quickFillSample: {
    en: '⚡ Quick-Fill Sample Data',
    hi: '⚡ त्वरित-भरें नमूना डेटा',
    mr: '⚡ द्रुत-भरा नमुना डेटा'
  },
  attendantName: {
    en: 'Attendant Name *',
    hi: 'परिचारक का नाम *',
    mr: 'परिचारकाचे नाव *'
  },
  attendantContact: {
    en: 'Attendant Contact *',
    hi: 'परिचारक संपर्क *',
    mr: 'परिचारकाचा संपर्क *'
  },
  hiddenFromPublic: {
    en: 'Hidden from public; visible to Hospital Desk.',
    hi: 'सार्वजनिक से छुपा हुआ; केवल अस्पताल डेस्क को दिखाई देता है।',
    mr: 'लोकांपासून लपलेले; केवळ रुग्णालय डेस्कला दृश्यमान.'
  },
  uploadRequisitionSlip: {
    en: 'Upload Hospital Blood Requisition Slip (Photo) *',
    hi: 'अस्पताल रक्त मांग पर्ची अपलोड करें (फोटो) *',
    mr: 'रुग्णालय रक्त मागणी पावती अपलोड करा (फोटो) *'
  },
  guestReqPostedTitle: {
    en: 'Emergency Request Posted (Fast Guest Mode)',
    hi: 'आपातकालीन अनुरोध पोस्ट किया गया (फास्ट गेस्ट मोड)',
    mr: 'आपत्कालीन विनंती पोस्ट केली (फास्ट गेस्ट मोड)'
  },
  guestTrackingId: {
    en: 'Guest Tracking ID (No Password Needed)',
    hi: 'गेस्ट ट्रैकिंग आईडी (पासवर्ड की आवश्यकता नहीं)',
    mr: 'गेस्ट ट्रॅकिंग आयडी (पासवर्डची आवश्यकता नाही)'
  },
  copyId: {
    en: 'Copy ID',
    hi: 'आईडी कॉपी करें',
    mr: 'आयडी कॉपी करा'
  },
  viewRequestsBoard: {
    en: 'View Live Requests Board',
    hi: 'लाइव अनुरोध बोर्ड देखें',
    mr: 'थेट विनंत्या बोर्ड पहा'
  },
  hospitalDeskTitle: {
    en: 'Hospital Verification Desk',
    hi: 'अस्पताल सत्यापन डेस्क',
    mr: 'रुग्णालय सत्यापन डेस्क'
  },
  liveDonorArrivals: {
    en: 'Live Incoming Donor Arrivals (Real-Time Sync)',
    hi: 'लाइव आने वाले दाता आगमन (रीयल-टाइम सिंक)',
    mr: 'थेट येणारे रक्तदाते आगमन (रिअल-टाइम सिंक)'
  },
  consentGatedVault: {
    en: 'Consent-Gated Donor Contact Vault (Hospital Desk Only)',
    hi: 'सहमति-गेटेड दाता संपर्क वॉल्ट (केवल अस्पताल डेस्क)',
    mr: 'संमती-गेटेड रक्तदाता संपर्क व्हॉल्ट (केवळ रुग्णालय डेस्क)'
  },
  viewDirectContact: {
    en: 'View Direct Donor Contact (Logged)',
    hi: 'प्रत्यक्ष दाता संपर्क देखें (लॉग किया गया)',
    mr: 'थेट रक्तदाता संपर्क पहा (नोंदणीकृत)'
  },
  revealPhone: {
    en: 'Reveal Phone (Audit Logged)',
    hi: 'फ़ोन दिखाएं (ऑडिट लॉग किया गया)',
    mr: 'फोन दाखवा (ऑडिट नोंदवले)'
  },
  dpdpCompliant: {
    en: 'DPDP Compliant Access',
    hi: 'डीपीडीपी अनुपालन पहुंच',
    mr: 'DPDP सुसंगत प्रवेश'
  },
  maskedInboxTitle: {
    en: 'Masked Coordination Inbox',
    hi: 'मास्कड समन्वय इनबॉक्स',
    mr: 'मास्क केलेले समन्वय इनबॉक्स'
  },
  zeroLeakagePrivacy: {
    en: '🛡️ Zero-Leakage Phone Privacy',
    hi: '🛡️ ज़ीरो-लीकेज फोन गोपनीयता',
    mr: '🛡️ शून्य-गळती फोन गोपनीयता'
  },
  privacyProtectedNotice: {
    en: 'Privacy-Protected Coordination Thread • Personal mobile numbers remain masked.',
    hi: 'गोपनीयता-संरक्षित समन्वय धागा • व्यक्तिगत मोबाइल नंबर मास्क रहते हैं।',
    mr: 'गोपनीयता-संरक्षित समन्वय टीप • वैयक्तिक मोबाईल नंबर लपलेले राहतात.'
  },
  typeSecureMessage: {
    en: 'Type a secure message...',
    hi: 'एक सुरक्षित संदेश टाइप करें...',
    mr: 'सुरक्षित संदेश टाइप करा...'
  },
  send: {
    en: 'Send',
    hi: 'भेजें',
    mr: 'पाठवा'
  },
  donorProfileTitle: {
    en: 'Donor Profile & Verification Vault',
    hi: 'दाता प्रोफाइल और सत्यापन वॉल्ट',
    mr: 'रक्तदाता प्रोफाइल आणि सत्यापन व्हॉल्ट'
  },
  verifiedDocsVault: {
    en: 'Verified Documents & Eligibility Vault',
    hi: 'सत्यापित दस्तावेज़ और पात्रता वॉल्ट',
    mr: 'सत्यापित दस्तऐवज आणि पात्रता व्हॉल्ट'
  },
  nearbyBloodStockTitle: {
    en: 'Nearby Blood Bank Live Stock (e-RaktKosh Sync)',
    hi: 'आसपास के ब्लड बैंक का लाइव स्टॉक (ई-रक्तकोश सिंक)',
    mr: 'जवळील ब्लड बँक थेट साठा (ई-रक्तकोश सिंक)'
  },
  wholeBlood: {
    en: 'Whole Blood',
    hi: 'पूर्ण रक्त',
    mr: 'संपूर्ण रक्त'
  },
  packedRbc: {
    en: 'Packed RBC',
    hi: 'पैक्ड आरबीसी',
    mr: 'पॅक्ड आरबीसी'
  },
  platelets: {
    en: 'Platelets',
    hi: 'प्लेटलेट्स',
    mr: 'प्लेटलेट्स'
  },
  reserveCallBank: {
    en: 'Reserve / Call Bank',
    hi: 'आरक्षित करें / बैंक को कॉल करें',
    mr: 'राखून ठेवा / बँकेला कॉल करा'
  },
  bloodGroupLabReport: {
    en: 'Blood Group Lab Report / Donor Card',
    hi: 'रक्त समूह लैब रिपोर्ट / दाता कार्ड',
    mr: 'रक्त गट प्रयोगशाळा अहवाल / रक्तदाता कार्ड'
  },
  identityHashVerified: {
    en: 'Identity Hash Verified',
    hi: 'पहचान हैश सत्यापित',
    mr: 'ओळख हॅश सत्यापित'
  },
  rawIdDiscarded: {
    en: 'Raw ID discarded after browser hashing to enforce the 90-day medical recovery cooldown.',
    hi: '90-दिन के चिकित्सा रिकवरी कूलडाउन को लागू करने के लिए ब्राउज़र हैशिंग के बाद कच्चा आईडी त्याग दिया गया।',
    mr: '९० दिवसांचा वैद्यकीय पुनर्प्राप्ती कूलडाउन लागू करण्यासाठी ब्राउझर हॅशिंगनंतर मूळ आयडी काढून टाकण्यात आला.'
  },
  updateReverifyId: {
    en: 'Update / Re-verify ID',
    hi: 'अद्यतन / पुनः सत्यापित आईडी',
    mr: 'अपडेट / पुनरावृत्ती आयडी'
  },
  viewReplaceReport: {
    en: 'View / Replace Report',
    hi: 'रिपोर्ट देखें / बदलें',
    mr: 'अहवाल पहा / बदला'
  },
  uploadBloodReport: {
    en: 'Upload Blood Report',
    hi: 'ब्लड रिपोर्ट अपलोड करें',
    mr: 'रक्त अहवाल अपलोड करा'
  }
};

const INITIAL_DONORS: Donor[] = [
  {
    id: 'd-bombay-1',
    donorCode: 'DNR-BOM-01',
    name: 'Suresh More',
    age: 34,
    bloodGroup: 'Oh',
    city: 'Navi Mumbai',
    lastDonationDate: '2025-12-10',
    distanceKm: 3.1,
    verificationStatus: 'ID Verified',
    donationHistory: [
      { date: '2025-12-10', hospital: 'DY Patil Hospital, Nerul', units: 1 },
      { date: '2025-06-11', hospital: 'MGM Hospital, Vashi', units: 1 },
      { date: '2025-03-01', hospital: 'Apollo Hospitals, CBD Belapur', units: 1 },
      { date: '2024-11-20', hospital: 'Fortis Hospital, Vashi', units: 1 },
      { date: '2024-07-15', hospital: 'Terna Hospital, Nerul', units: 1 },
      { date: '2024-02-10', hospital: 'DY Patil Hospital, Nerul', units: 1 },
      { date: '2023-10-05', hospital: 'MGM Hospital, Vashi', units: 1 },
      { date: '2023-05-12', hospital: 'Apollo Hospitals, CBD Belapur', units: 1 },
      { date: '2023-01-10', hospital: 'Fortis Hospital, Vashi', units: 1 },
      { date: '2022-08-14', hospital: 'Terna Hospital, Nerul', units: 1 },
      { date: '2022-04-01', hospital: 'DY Patil Hospital, Nerul', units: 1 }
    ],
    isAvailable: true,
    aadhaarToken: 'a1b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef0',
    maskedAadhaar: 'XXXX-XXXX-8812'
  },
  {
    id: 'd-bombay-2',
    donorCode: 'DNR-BOM-02',
    name: 'Meena Kadam',
    age: 29,
    bloodGroup: 'Oh',
    city: 'Mumbai',
    lastDonationDate: '2026-01-15',
    distanceKm: 7.4,
    verificationStatus: 'ID Verified',
    donationHistory: [
      { date: '2026-01-15', hospital: 'KEM Hospital, Parel', units: 1 },
      { date: '2025-09-10', hospital: 'Lilavati Hospital, Bandra', units: 1 },
      { date: '2025-05-04', hospital: 'Tata Memorial Hospital, Parel', units: 1 },
      { date: '2024-12-01', hospital: 'KEM Hospital, Parel', units: 1 },
      { date: '2024-08-20', hospital: 'Lilavati Hospital, Bandra', units: 1 },
      { date: '2024-04-10', hospital: 'Tata Memorial Hospital, Parel', units: 1 }
    ],
    isAvailable: true,
    aadhaarToken: 'b2c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef01',
    maskedAadhaar: 'XXXX-XXXX-9934'
  },
  {
    id: 'd-rhnull-1',
    donorCode: 'DNR-NULL-1',
    name: 'Dr. Arthur Pendelton',
    age: 42,
    bloodGroup: 'Rh-null',
    city: 'Mumbai',
    lastDonationDate: '2025-11-01',
    distanceKm: 14.5,
    verificationStatus: 'ID Verified',
    donationHistory: [
      { date: '2025-11-01', hospital: 'Lilavati Hospital, Bandra', units: 1 },
      { date: '2025-06-12', hospital: 'Hinduja Hospital, Mahim', units: 1 },
      { date: '2025-02-14', hospital: 'Breach Candy Hospital', units: 1 }
    ],
    isAvailable: true,
    aadhaarToken: 'c3d4e5f67890123456789abcdef0123456789abcdef0123456789abcdef012',
    maskedAadhaar: 'XXXX-XXXX-0019'
  },
  {
    id: 'd1',
    donorCode: 'DNR-4821',
    name: 'Rahul Sharma',
    age: 28,
    bloodGroup: 'O-',
    city: 'Navi Mumbai',
    lastDonationDate: '2026-02-10',
    distanceKm: 2.4,
    verificationStatus: 'ID Verified',
    donationHistory: [
      { date: '2026-02-10', hospital: 'DY Patil Hospital, Nerul', units: 1 },
      { date: '2025-10-15', hospital: 'Apollo Hospitals, CBD Belapur', units: 1 }
    ],
    isAvailable: true,
    aadhaarToken: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    maskedAadhaar: 'XXXX-XXXX-9042',
    bloodReportName: 'Blood_Group_Report_O_Neg.pdf',
    bloodReportDate: '14 Aug 2026',
    bloodReportStatus: 'Lab Verified'
  },
  {
    id: 'd2',
    donorCode: 'DNR-9012',
    name: 'Priya Deshmukh',
    age: 32,
    bloodGroup: 'A+',
    city: 'Mumbai',
    lastDonationDate: '2026-05-01',
    distanceKm: 5.1,
    verificationStatus: 'ID Verified',
    donationHistory: [
      { date: '2026-05-01', hospital: 'KEM Hospital, Parel', units: 1 }
    ],
    isAvailable: true,
    aadhaarToken: 'cf23df2207d99a74fbe169e3eba035e633b65d947104c9e26c1539f17af69832',
    maskedAadhaar: 'XXXX-XXXX-1188'
  }
];

const INITIAL_REQUESTS: EmergencyRequest[] = [
  {
    id: 'req-bombay-1',
    patientName: 'Vilasrao Deshmukh',
    bloodGroup: 'Oh',
    component: 'Packed RBC',
    unitsNeeded: 2,
    unitsPledged: 0,
    hospital: 'DY Patil Hospital (Nerul)',
    hospitalAddress: 'Sector 7, Nerul, Navi Mumbai, Maharashtra 400706',
    hospitalDeskPhone: '+91 22-2770-9500 Ext. 402',
    requiredBy: 'Today, 4:00 PM',
    timestamp: '10 mins ago',
    verificationStatus: 'Hospital-Verified Request',
    contactPerson: 'Dr. Rameshwar Rao',
    contactPhone: '+91 22 2773 5900',
    requisitionNumber: 'REQ-HOSP-2026-8419',
    requisitionSlipName: 'Bombay_Oh_Requisition.pdf',
    ocrStampDetected: true,
    status: 'Active',
    spamReports: 0,
    radiusKm: 3
  },
  {
    id: 'req-platelet-1',
    patientName: 'Anita Swaminathan',
    bloodGroup: 'A+',
    component: 'Platelets',
    unitsNeeded: 2,
    unitsPledged: 0,
    hospital: 'Apollo Hospitals (CBD Belapur)',
    hospitalAddress: 'Plot #13, Parsik Hill Rd, CBD Belapur, Navi Mumbai 400614',
    hospitalDeskPhone: '+91 22-3357-2000 Ext. 118',
    requiredBy: 'Today, 7:00 PM',
    timestamp: '25 mins ago',
    verificationStatus: 'Hospital-Verified Request',
    contactPerson: 'Dr. V. K. Sharma',
    contactPhone: '+91 22 3357 2000',
    requisitionNumber: 'REQ-HOSP-2026-9011',
    requisitionSlipName: 'Platelet_SDP_Indet.pdf',
    ocrStampDetected: true,
    status: 'Active',
    spamReports: 0,
    radiusKm: 3
  }
];

export default function App() {
  // Language switcher state (EN | हिंदी | मराठी)
  const [lang, setLang] = useState<'en' | 'hi' | 'mr'>(() => {
    const saved = localStorage.getItem('lifelink_lang');
    if (saved === 'hi' || saved === 'mr' || saved === 'en') return saved;
    return 'en';
  });

  useEffect(() => {
    localStorage.setItem('lifelink_lang', lang);
  }, [lang]);

  const t = (key: string): string => {
    return (translations[key] && translations[key][lang]) || (translations[key] && translations[key]['en']) || key;
  };

  // Persistence state
  const [donors, setDonors] = useState<Donor[]>(() => {
    const saved = localStorage.getItem('lifelink_donors');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return INITIAL_DONORS;
  });

  const [requests, setRequests] = useState<EmergencyRequest[]>(() => {
    const saved = localStorage.getItem('lifelink_requests');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return INITIAL_REQUESTS;
  });

  const [pledges, setPledges] = useState<Pledge[]>(() => {
    const saved = localStorage.getItem('lifelink_pledges');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return [];
  });

  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => {
    const saved = localStorage.getItem('lifelink_current_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return null;
  });

  const [privateVault, setPrivateVault] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('private_donor_vault');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return {
      'd-bombay-1': '+91 98204 11111',
      'd-bombay-2': '+91 97011 22222',
      'd-rhnull-1': '+91 99231 33333',
      'd1': '+91 98204 12345',
      'd2': '+91 97011 88990'
    };
  });

  // Hospital Blood Bank Live Component Stock state
  const [hospitalStock, setHospitalStock] = useState<Record<string, 'Adequate' | 'Low' | 'Critical'>>({
    'Whole Blood': 'Adequate',
    'Packed RBC': 'Critical',
    'Platelets': 'Low'
  });

  // SOS Share Modal state
  const [sosModalRequest, setSosModalRequest] = useState<EmergencyRequest | null>(null);

  // Post-Donation Recovery & Milestone modal state
  const [completedDonationDonor, setCompletedDonationDonor] = useState<Donor | null>(null);

  useEffect(() => {
    localStorage.setItem('lifelink_donors', JSON.stringify(donors));
  }, [donors]);

  useEffect(() => {
    localStorage.setItem('lifelink_requests', JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    localStorage.setItem('lifelink_pledges', JSON.stringify(pledges));
  }, [pledges]);

  useEffect(() => {
    localStorage.setItem('lifelink_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('private_donor_vault', JSON.stringify(privateVault));
  }, [privateVault]);

  // Navigation & UI state: Segmented tab for main feed ('requests' | 'directory' | 'raktkosh'), plus secondary tabs ('passes', 'desk')
  const [mainFeedTab, setMainFeedTab] = useState<'requests' | 'directory' | 'raktkosh'>('requests');
  const [activeSecondaryTab, setActiveSecondaryTab] = useState<'feed' | 'passes' | 'desk' | 'profile'>('feed');
  const [regBloodReportName, setRegBloodReportName] = useState<string>('');
  const [regBloodReportDataUrl, setRegBloodReportDataUrl] = useState<string>('');
  const [selectedReportDonor, setSelectedReportDonor] = useState<Donor | null>(null);
  const [directoryViewMode, setDirectoryViewMode] = useState<'list' | 'map'>('list');
  const [selectedMapDonor, setSelectedMapDonor] = useState<Donor | null>(null);
  const [bloodBankStockList, setBloodBankStockList] = useState<BloodBankStockItem[]>(() => {
    const saved = localStorage.getItem('lifelink_raktkosh_stock');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return initialBloodBankStock;
  });

  useEffect(() => {
    localStorage.setItem('lifelink_raktkosh_stock', JSON.stringify(bloodBankStockList));
  }, [bloodBankStockList]);

  const [filterBloodGroup, setFilterBloodGroup] = useState<string>('ALL');
  const [filterCity, setFilterCity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Drawers
  const [modalMode, setModalMode] = useState<'none' | 'authModal' | 'postRequest' | 'pledge' | 'gatePass' | 'donorHistory' | 'requestDetail' | 'slipModal' | 'radar' | 'sos' | 'recoveryCard' | 'chatInbox' | 'reportModal' | 'guestConfirmation'>('none');
  const [authModalTab, setAuthModalTab] = useState<'donor' | 'hospital'>('donor');
  const [selectedRequestForPledge, setSelectedRequestForPledge] = useState<EmergencyRequest | null>(null);
  const [selectedDonorForHistory, setSelectedDonorForHistory] = useState<Donor | null>(null);
  const [selectedRequestForDetail, setSelectedRequestForDetail] = useState<EmergencyRequest | null>(null);
  const [selectedSlipRequest, setSelectedSlipRequest] = useState<EmergencyRequest | null>(null);
  const [latestGatePass, setLatestGatePass] = useState<Pledge | null>(null);

  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => {
    const saved = localStorage.getItem('lifelink_chat_threads');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [
      {
        id: 'thread-1',
        requestId: 'req-1',
        requestTitle: 'O- Negative Emergency - DY Patil Hospital',
        donorId: 'd-1',
        donorCode: 'DNR-4821',
        hospitalName: 'DY Patil Hospital (Nerul)',
        requisitionNumber: 'REQ-DY-2026-8841',
        status: 'Active',
        lastMessageTime: '10:30 AM',
        unreadCount: 1
      }
    ];
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('lifelink_chat_messages');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [
      {
        id: 'msg-1',
        threadId: 'thread-1',
        senderRole: 'hospital',
        senderName: 'DY Patil Desk',
        text: 'Hello DNR-4821, we received your pledge. Please coordinate your arrival.',
        timestamp: '10:28 AM'
      },
      {
        id: 'msg-2',
        threadId: 'thread-1',
        senderRole: 'donor',
        senderName: 'Rahul Sharma (DNR-4821)',
        text: 'On my way — ETA 15 mins',
        timestamp: '10:30 AM'
      }
    ];
  });

  const [activeChatThreadId, setActiveChatThreadId] = useState<string | null>('thread-1');
  const [newChatMessageText, setNewChatMessageText] = useState('');

  useEffect(() => {
    localStorage.setItem('lifelink_chat_threads', JSON.stringify(chatThreads));
  }, [chatThreads]);

  useEffect(() => {
    localStorage.setItem('lifelink_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  // Toast & Cooldown
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cooldownAlert, setCooldownAlert] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Auth form states
  const [donorLoginCodeOrEmail, setDonorLoginCodeOrEmail] = useState('');
  const [regName, setRegName] = useState('');
  const [regAge, setRegAge] = useState(25);
  const [regBloodGroup, setRegBloodGroup] = useState<BloodGroupType>('O+');
  const [regCity, setRegCity] = useState<'Navi Mumbai' | 'Mumbai' | 'Thane' | 'Pune'>('Navi Mumbai');
  const [regPhone, setRegPhone] = useState('');
  const [regCriticalOptIn, setRegCriticalOptIn] = useState(true);
  const [regLastDonation, setRegLastDonation] = useState('');
  const [regAadhaar, setRegAadhaar] = useState('');
  const [regDpdpConsent, setRegDpdpConsent] = useState(false);
  const [contactAuditLogs, setContactAuditLogs] = useState<{ id: string; donorCode: string; hospitalName: string; requisitionId: string; timestamp: string; phone: string }[]>(() => {
    const saved = localStorage.getItem('lifelink_dpdp_audit_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [];
  });
  const [hospitalRevealedContacts, setHospitalRevealedContacts] = useState<Record<string, boolean>>({});

  useEffect(() => {
    localStorage.setItem('lifelink_dpdp_audit_logs', JSON.stringify(contactAuditLogs));
  }, [contactAuditLogs]);

  const [hospLoginId, setHospLoginId] = useState('');

  // Post Request Form (with Requisition Slip Photo Upload & OCR Scan Simulation)
  const [reqPatientName, setReqPatientName] = useState('');
  const [reqAttendantName, setReqAttendantName] = useState('');
  const [reqAttendantPhone, setReqAttendantPhone] = useState('');
  const [latestGuestTrackingId, setLatestGuestTrackingId] = useState<string | null>(null);
  const [reqBloodGroup, setReqBloodGroup] = useState<BloodGroupType>('Oh');
  const [reqComponent, setReqComponent] = useState<'Whole Blood' | 'Packed RBC' | 'Platelets'>('Packed RBC');
  const [reqUnits, setReqUnits] = useState(2);
  const [reqHospital, setReqHospital] = useState('DY Patil Hospital (Nerul)');
  const [reqRequiredBy, setReqRequiredBy] = useState('Today, 8:00 PM');
  const [reqContactPerson, setReqContactPerson] = useState('');
  const [reqContactPhone, setReqContactPhone] = useState('');
  
  // OCR Scan Simulation state
  const [isScanningSlip, setIsScanningSlip] = useState(false);
  const [scanProgressText, setScanProgressText] = useState('');
  const [uploadedSlipName, setUploadedSlipName] = useState('');
  const [uploadedSlipDataUrl, setUploadedSlipDataUrl] = useState('');
  const [extractedReqId, setExtractedReqId] = useState('');
  const [ocrStampDetected, setOcrStampDetected] = useState(false);

  // Checklist
  const [checkWeight, setCheckWeight] = useState(false);
  const [checkHemo, setCheckHemo] = useState(false);
  const [checkNoFever, setCheckNoFever] = useState(false);

  // Handle Slip Upload & Simulate OCR Extraction
  const handleSlipPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const duplicate = requests.find(r => r.requisitionSlipName === file.name);
    if (duplicate) {
      showToast('Anti-Spam Warning: This exact requisition slip photo has already been uploaded previously.');
      return;
    }

    setUploadedSlipName(file.name);
    setIsScanningSlip(true);
    setScanProgressText('Scanning hospital stamp & extracting requisition ID...');

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      setUploadedSlipDataUrl(uploadEvent.target?.result as string || '');
    };
    reader.readAsDataURL(file);

    setTimeout(() => {
      setIsScanningSlip(false);
      const generatedId = `REQ-HOSP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      setExtractedReqId(generatedId);
      setOcrStampDetected(true);
      showToast(`OCR Success! Extracted Requisition ID: ${generatedId} | Hospital Stamp & Signature Verified.`);
    }, 2000);
  };

  const getDonorTier = (donor: Donor) => {
    const count = donor.donationHistory.length;
    const isRare = donor.bloodGroup === 'Oh' || donor.bloodGroup === 'Rh-null';

    if (count >= 10 || isRare) {
      return {
        name: 'Platinum Champion',
        badgeColor: 'bg-slate-900 text-white border border-slate-700',
        cardStyle: 'bg-white border-[1.5px] border-[#1E293B] shadow-[0_2px_8px_rgba(15,23,42,0.06)]',
        headerHighlight: 'bg-slate-50'
      };
    } else if (count >= 5) {
      return {
        name: 'Gold Guardian • 5+ Donations',
        badgeColor: 'bg-amber-100 text-amber-900 border border-amber-300',
        cardStyle: 'bg-white border-[1.5px] border-[#D97706] shadow-[0_2px_8px_rgba(15,23,42,0.04)]',
        headerHighlight: 'bg-[#FFFBEB]'
      };
    } else if (count >= 2) {
      return {
        name: 'Silver Lifesaver',
        badgeColor: 'bg-slate-100 text-slate-800 border border-slate-300',
        cardStyle: 'bg-[#F8FAFC] border-[1.5px] border-[#94A3B8] shadow-[0_2px_8px_rgba(15,23,42,0.04)]',
        headerHighlight: 'bg-slate-50'
      };
    } else {
      return {
        name: 'Standard Donor',
        badgeColor: 'bg-slate-100 text-slate-700 border border-slate-200',
        cardStyle: 'bg-white border border-[#E5E7EB] shadow-[0_2px_8px_rgba(15,23,42,0.04)]',
        headerHighlight: 'bg-white'
      };
    }
  };

  // Feature 1: Platelet (SDP) Apheresis Smart Rules (14-day cooldown instead of 90 days for platelets)
  const calculateEligibility = (lastDonationDateStr: string, age: number, isAvailable: boolean, isPlateletOnly: boolean = false) => {
    if (!isAvailable) {
      return { isEligible: false, statusLabel: 'Paused', nextEligibleDate: 'Paused' };
    }
    if (age < 18) {
      return { isEligible: false, statusLabel: 'Underage', nextEligibleDate: 'N/A' };
    }
    if (!lastDonationDateStr) {
      return { isEligible: true, statusLabel: t('eligibleNow'), nextEligibleDate: 'Immediate' };
    }

    const lastDate = new Date(lastDonationDateStr);
    const nextEligible = new Date(lastDate);
    // 14 days for Platelets (SDP Apheresis), 90 days for Whole Blood / RBC
    const cooldownDays = isPlateletOnly ? 14 : 90;
    nextEligible.setDate(nextEligible.getDate() + cooldownDays);

    const today = new Date();
    const isEligible = today >= nextEligible;

    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
    const nextEligibleFormatted = nextEligible.toLocaleDateString('en-IN', options);

    return {
      isEligible,
      statusLabel: isEligible ? t('eligibleNow') : `${t('eligibleOn')} ${nextEligibleFormatted}`,
      nextEligibleDate: nextEligibleFormatted,
      nextEligibleObj: nextEligible
    };
  };

  const handleQuickDemoDonor = () => {
    const demoDonor = donors[0];
    setCurrentUser({
      role: 'donor',
      id: demoDonor.id,
      name: demoDonor.name,
      code: demoDonor.donorCode,
      bloodGroup: demoDonor.bloodGroup
    });
    setModalMode('none');
    showToast(`Logged in as Donor: ${demoDonor.name} (${demoDonor.donorCode})`);
  };

  const handleQuickDemoHospital = () => {
    setCurrentUser({
      role: 'hospital',
      id: 'hosp-1',
      name: 'Dr. Rameshwar Rao',
      hospitalName: 'DY Patil Hospital (Nerul)'
    });
    setModalMode('none');
    showToast('Logged in as Hospital: DY Patil Blood Bank (Nerul)');
    setActiveSecondaryTab('desk');
  };

  const handleDonorSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const query = (donorLoginCodeOrEmail || '').toLowerCase();
    const found = donors.find(d => (d.donorCode || '').toLowerCase() === query || (d.name || '').toLowerCase().includes(query));
    if (found) {
      setCurrentUser({
        role: 'donor',
        id: found.id,
        name: found.name,
        code: found.donorCode,
        bloodGroup: found.bloodGroup
      });
      setModalMode('none');
      showToast(`Welcome back, ${found.name} (${found.donorCode})!`);
    } else {
      showToast('Donor ID not found.');
    }
  };

  async function hashAadhaar(aadhaarNumber: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(aadhaarNumber.trim());
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  const handleDonorRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCooldownAlert(null);

    const cleanAadhaar = (regAadhaar || '').replace(/\s+/g, '');
    if (cleanAadhaar.length !== 12 || !/^\d{12}$/.test(cleanAadhaar)) {
      showToast('Please enter a valid 12-digit Aadhaar / VID.');
      return;
    }
    if (!regDpdpConsent) {
      showToast('You must accept the privacy consent.');
      return;
    }
    if (!regName || !regPhone) {
      showToast('Please provide your name and phone number.');
      return;
    }

    const hashToken = await hashAadhaar(cleanAadhaar);
    const masked = `XXXX-XXXX-${cleanAadhaar.slice(-4)}`;

    const existing = donors.find(d => d.aadhaarToken === hashToken);
    if (existing) {
      const eligibility = calculateEligibility(existing.lastDonationDate, existing.age, existing.isAvailable);
      if (!eligibility.isEligible) {
        setCooldownAlert(`Registration Blocked: Aadhaar linked to recent donation.`);
        return;
      } else {
        setDonorLoginCodeOrEmail(existing.donorCode);
        return;
      }
    }

    const generatedCode = `DNR-${Math.floor(1000 + Math.random() * 9000)}`;
    const newDonorId = `d-${Date.now()}`;

    const newDonor: Donor = {
      id: newDonorId,
      donorCode: generatedCode,
      name: regName,
      age: Number(regAge),
      bloodGroup: regBloodGroup,
      city: regCity,
      lastDonationDate: regLastDonation || new Date().toISOString().split('T')[0],
      distanceKm: Number((Math.random() * 8 + 0.5).toFixed(1)),
      verificationStatus: 'ID Verified',
      donationHistory: regLastDonation ? [{ date: regLastDonation, hospital: `${regCity} Blood Bank`, units: 1 }] : [],
      isAvailable: true,
      aadhaarToken: hashToken,
      maskedAadhaar: masked,
      criticalOptIn: regCriticalOptIn,
      bloodReportName: regBloodReportName || 'Blood_Group_Lab_Report.pdf',
      bloodReportDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      bloodReportDataUrl: regBloodReportDataUrl || undefined,
      bloodReportStatus: 'Lab Verified'
    };

    setDonors([newDonor, ...donors]);
    setPrivateVault({ ...privateVault, [newDonorId]: regPhone });
    setCurrentUser({ role: 'donor', id: newDonorId, name: regName, code: generatedCode, bloodGroup: regBloodGroup });
    setModalMode('none');
    showToast(`Secure Donor Account Created: ${generatedCode}`);
  };

  const handleHospitalSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentUser({ role: 'hospital', id: `h-${Date.now()}`, name: 'Hospital Administrator', hospitalName: 'DY Patil Hospital (Nerul)' });
    setModalMode('none');
    showToast('Signed in to Hospital Desk.');
    setActiveSecondaryTab('desk');
  };

  const handlePostRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqPatientName || !reqAttendantName || !reqAttendantPhone || !extractedReqId) {
      showToast('Please provide Patient Name, Attendant Name, Attendant Phone, and a valid Hospital Requisition Slip.');
      return;
    }

    const trackingId = `TRK-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newReq: EmergencyRequest = {
      id: `req-${Date.now()}`,
      patientName: reqPatientName,
      bloodGroup: reqBloodGroup,
      component: reqComponent,
      unitsNeeded: Number(reqUnits),
      unitsPledged: 0,
      hospital: reqHospital,
      hospitalAddress: 'Navi Mumbai, Maharashtra',
      hospitalDeskPhone: '+91 22-2770-9500 Ext. 402',
      requiredBy: reqRequiredBy,
      timestamp: 'Just now',
      verificationStatus: 'Verification Pending',
      contactPerson: reqAttendantName,
      contactPhone: reqAttendantPhone,
      requisitionNumber: extractedReqId,
      requisitionSlipName: uploadedSlipName,
      requisitionSlipDataUrl: uploadedSlipDataUrl,
      ocrStampDetected: ocrStampDetected,
      status: 'Active',
      spamReports: 0,
      radiusKm: 3
    };

    setRequests([newReq, ...requests]);
    setLatestGuestTrackingId(trackingId);
    setModalMode('guestConfirmation');

    setReqPatientName('');
    setReqAttendantName('');
    setReqAttendantPhone('');
    setExtractedReqId('');
    setUploadedSlipName('');
    setUploadedSlipDataUrl('');
    setOcrStampDetected(false);

    showToast('Emergency request posted in Fast Guest Mode!');
    setMainFeedTab('requests');
    setActiveSecondaryTab('feed');
  };

  const handlePledgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkWeight || !checkHemo || !checkNoFever) {
      showToast('Please confirm all safety checklist items.');
      return;
    }
    if (!selectedRequestForPledge || !currentUser) return;

    const passcode = `${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}`;
    const newPledge: Pledge = {
      id: `pledge-${Date.now()}`,
      requestId: selectedRequestForPledge.id,
      donorId: currentUser.id,
      donorCode: currentUser.code || 'DNR-4821',
      donorName: currentUser.name,
      bloodGroup: currentUser.bloodGroup || 'O+',
      status: 'Hospital Gate Pass Issued',
      arrivalStatus: 'Pledged', // Feature 2: Default arrival status
      pledgedAt: 'Just now',
      hospitalName: selectedRequestForPledge.hospital,
      hospitalDeskPhone: selectedRequestForPledge.hospitalDeskPhone,
      passcode,
      safetyChecklist: { weightOver50: checkWeight, hemoglobinOver125: checkHemo, noFeverOrAntibiotics: checkNoFever }
    };

    setPledges([newPledge, ...pledges]);
    setRequests(requests.map(r => r.id === selectedRequestForPledge.id ? { ...r, unitsPledged: r.unitsPledged + 1 } : r));

    const threadId = `thread-${selectedRequestForPledge.id}-${newPledge.id}`;
    const existingThread = chatThreads.find(t => t.id === threadId);
    if (!existingThread) {
      const newThread: ChatThread = {
        id: threadId,
        requestId: selectedRequestForPledge.id,
        requestTitle: `${selectedRequestForPledge.bloodGroup} for ${selectedRequestForPledge.patientName} at ${selectedRequestForPledge.hospital}`,
        donorId: currentUser.id,
        donorCode: newPledge.donorCode,
        hospitalName: selectedRequestForPledge.hospital,
        requisitionNumber: selectedRequestForPledge.requisitionNumber,
        status: 'Active',
        lastMessageTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        unreadCount: 1
      };
      setChatThreads(prev => [newThread, ...prev]);
      const initialMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        threadId: threadId,
        senderRole: 'hospital',
        senderName: selectedRequestForPledge.hospital,
        text: `Welcome! Secure coordination thread opened for Requisition #${selectedRequestForPledge.requisitionNumber}.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [initialMsg, ...prev]);
    }

    setLatestGatePass(newPledge);
    setModalMode('gatePass');
    showToast('Pledge confirmed! Gate pass generated.');
  };

  const handleApproveRequest = (requestId: string) => {
    setRequests(requests.map(r => r.id === requestId ? { ...r, verificationStatus: 'Hospital-Verified Request' } : r));
    showToast('Requisition verified & approved by hospital blood bank.');
  };

  // Feature 3: Post-Donation Recovery & Milestone Card trigger on fulfillment
  const handleMarkFulfilled = (requestId: string) => {
    const req = requests.find(r => r.id === requestId);
    if (!req) return;

    setRequests(requests.map(r => r.id === requestId ? { ...r, status: 'Fulfilled' } : r));

    const todayStr = new Date().toISOString().split('T')[0];
    let updatedDonor: Donor | null = null;

    setDonors(donors.map(d => {
      if (d.bloodGroup === req.bloodGroup) {
        const newHistory = [{ date: todayStr, hospital: req.hospital, units: req.unitsNeeded }, ...d.donationHistory];
        updatedDonor = {
          ...d,
          lastDonationDate: todayStr,
          donationHistory: newHistory
        };
        return updatedDonor;
      }
      return d;
    }));

    if (updatedDonor) {
      setCompletedDonationDonor(updatedDonor);
      setModalMode('recoveryCard');
    }

    showToast('Donation marked Completed & Verified by Hospital! Donor tier upgraded & 90-day cooldown timer reset.');
  };

  const handleSimulateRadiusExpansion = (reqId: string) => {
    setRequests(requests.map(r => {
      if (r.id === reqId) {
        const nextRadius = (r.radiusKm || 3) === 3 ? 10 : 25;
        return { ...r, radiusKm: nextRadius };
      }
      return r;
    }));
    showToast('Radius search successfully expanded to wider sector!');
  };

  const filteredDonors = donors.filter(d => {
    if (filterBloodGroup === 'Oh') {
      if (d.bloodGroup !== 'Oh') return false;
    } else if (filterBloodGroup === 'Rh-null') {
      if (d.bloodGroup !== 'Rh-null') return false;
    } else {
      const matchesGroup = filterBloodGroup === 'ALL' || d.bloodGroup === filterBloodGroup;
      if (!matchesGroup) return false;
    }

    const matchesCity = filterCity === 'ALL' || d.city === filterCity;
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch = !searchQuery || (d.name || '').toLowerCase().includes(q) || (d.donorCode || '').toLowerCase().includes(q) || (d.city || '').toLowerCase().includes(q);
    return matchesCity && matchesSearch;
  });

  const filteredRequests = requests.filter(r => {
    if (filterBloodGroup === 'Oh') {
      if (r.bloodGroup !== 'Oh') return false;
    } else if (filterBloodGroup === 'Rh-null') {
      if (r.bloodGroup !== 'Rh-null') return false;
    } else {
      const matchesGroup = filterBloodGroup === 'ALL' || r.bloodGroup === filterBloodGroup;
      if (!matchesGroup) return false;
    }
    const cityQ = (filterCity || '').toLowerCase();
    const q = (searchQuery || '').toLowerCase();
    const matchesCity = filterCity === 'ALL' || (r.hospital || '').toLowerCase().includes(cityQ);
    const matchesSearch = !searchQuery || (r.patientName || '').toLowerCase().includes(q) || (r.hospital || '').toLowerCase().includes(q);
    return matchesCity && matchesSearch;
  });

  const allBloodGroupsList: BloodGroupType[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', 'Oh', 'Rh-null'];

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex flex-col font-sans selection:bg-rose-100 selection:text-rose-900">
      
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB] py-3 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveSecondaryTab('feed'); setMainFeedTab('requests'); }}>
          <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-[#DC2626] text-white flex items-center justify-center font-bold shadow-xs shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg sm:text-xl text-slate-900 leading-tight">{t('brandTitle')}</span>
            <span className="text-[11px] sm:text-xs font-medium text-rose-600 leading-tight">{t('brandSlogan')}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-0.5 text-[11px] sm:text-xs font-medium">
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${lang === 'en' ? 'bg-white text-[#111827] shadow-xs font-bold' : 'text-[#4B5563]'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang('hi')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${lang === 'hi' ? 'bg-white text-[#111827] shadow-xs font-bold' : 'text-[#4B5563]'}`}
            >
              हिंदी
            </button>
            <button
              onClick={() => setLang('mr')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${lang === 'mr' ? 'bg-white text-[#111827] shadow-xs font-bold' : 'text-[#4B5563]'}`}
            >
              मराठी
            </button>
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2 bg-[#F9FAFB] border border-[#E5E7EB] px-3 py-1.5 rounded-xl">
              <span className="text-xs font-bold text-[#111827] truncate max-w-[100px]">{currentUser.name}</span>
              <button onClick={() => setCurrentUser(null)} className="text-[#4B5563] hover:text-[#DC2626]">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setModalMode('authModal')}
              className="px-3 py-1.5 bg-[#111827] hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t('loginRegister')}</span>
            </button>
          )}

          {currentUser && (
            <button
              onClick={() => {
                setModalMode('chatInbox');
                if (!activeChatThreadId && chatThreads.length > 0) {
                  setActiveChatThreadId(chatThreads[0].id);
                }
              }}
              className="relative px-3 py-1.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-[#DC2626] font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{t('inbox')}</span>
              {chatThreads.reduce((acc, t) => acc + t.unreadCount, 0) > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#DC2626] text-white text-[10px] font-mono font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                  {chatThreads.reduce((acc, t) => acc + t.unreadCount, 0)}
                </span>
              )}
            </button>
          )}

          {pledges.length > 0 && (
            <button
              onClick={() => setActiveSecondaryTab('passes')}
              className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors ${activeSecondaryTab === 'passes' ? 'bg-rose-50 text-[#DC2626]' : 'text-[#4B5563] hover:text-[#111827]'}`}
            >
              {t('passes')} ({pledges.length})
            </button>
          )}

          {currentUser?.role === 'donor' && (
            <button
              onClick={() => setActiveSecondaryTab('profile')}
              className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors ${activeSecondaryTab === 'profile' ? 'bg-rose-50 text-[#DC2626]' : 'text-[#4B5563] hover:text-[#111827]'}`}
            >
              {t('myProfile')}
            </button>
          )}
        </div>
      </header>

      {/* Single Centered Column */}
      <main className="flex-1 max-w-[880px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">

        {/* Focused Search Bar */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)] flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
            />
          </div>

          <select
            value={filterBloodGroup}
            onChange={(e) => setFilterBloodGroup(e.target.value)}
            className="px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium text-[#111827]"
          >
            <option value="ALL">{t('allBloodGroups')}</option>
            {allBloodGroupsList.map(bg => (
              <option key={bg} value={bg}>{bg === 'Oh' ? 'Bombay (Oh)' : bg === 'Rh-null' ? 'Rh-null (Golden)' : bg}</option>
            ))}
          </select>

          <select
            value={filterCity}
            onChange={(e) => setFilterCity(e.target.value)}
            className="px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium text-[#111827]"
          >
            <option value="ALL">{t('allCities')}</option>
            <option value="Navi Mumbai">Navi Mumbai</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Thane">Thane</option>
            <option value="Pune">Pune</option>
          </select>

          <button
            onClick={() => setModalMode('postRequest')}
            className="px-4 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-colors shadow-xs flex items-center gap-1.5 shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t('postRequest')}</span>
          </button>
        </div>

        {/* Secondary Navigation */}
        {activeSecondaryTab === 'feed' && (
          <div className="space-y-6">
            
            <div className="flex flex-wrap items-center justify-between border-b border-[#E5E7EB] gap-4 pb-2">
              <div className="flex flex-wrap gap-8">
                <button
                  onClick={() => setMainFeedTab('requests')}
                  className={`pb-3 text-sm font-bold transition-colors border-b-2 flex items-center gap-2 ${mainFeedTab === 'requests' ? 'border-[#DC2626] text-[#111827]' : 'border-transparent text-[#4B5563]'}`}
                >
                  <span>{t('navRequests')}</span>
                  <span className="px-2.5 py-0.5 bg-rose-50 text-[#DC2626] text-[10px] font-mono rounded-full font-bold">
                    {filteredRequests.length}
                  </span>
                </button>
                <button
                  onClick={() => setMainFeedTab('directory')}
                  className={`pb-3 text-sm font-bold transition-colors border-b-2 flex items-center gap-2 ${mainFeedTab === 'directory' ? 'border-[#DC2626] text-[#111827]' : 'border-transparent text-[#4B5563]'}`}
                >
                  <span>{t('navDirectory')}</span>
                  <span className="px-2.5 py-0.5 bg-slate-100 text-[#4B5563] text-[10px] font-mono rounded-full font-bold">
                    {filteredDonors.length}
                  </span>
                </button>
                <button
                  onClick={() => setMainFeedTab('raktkosh')}
                  className={`pb-3 text-sm font-bold transition-colors border-b-2 flex items-center gap-2 ${mainFeedTab === 'raktkosh' ? 'border-[#DC2626] text-[#111827]' : 'border-transparent text-[#4B5563]'}`}
                >
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>{t('nearbyStock')}</span>
                </button>
              </div>

              {mainFeedTab === 'directory' && (
                <button
                  onClick={() => setModalMode('radar')}
                  className="px-3.5 py-1.5 bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] text-[#111827] text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs mb-2"
                >
                  <Radar className="w-4 h-4 text-[#DC2626]" />
                  <span>{t('mapRadarView')}</span>
                </button>
              )}
            </div>

            {/* TAB CONTENT: EMERGENCY REQUESTS */}
            {mainFeedTab === 'requests' && (
              <div className="space-y-4">
                {(filterBloodGroup === 'Oh' || filteredRequests.some(r => r.bloodGroup === 'Oh')) && (
                  <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs text-amber-950 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-amber-900">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{t('rareBombayNotice')}</span>
                    </div>
                    <p className="leading-relaxed">
                      {t('rareBombayNoticeDesc')}
                    </p>
                  </div>
                )}

                {filteredRequests.length > 0 ? (
                  filteredRequests.map(req => {
                    const isStockCritical = hospitalStock[req.component] === 'Critical';
                    const currentRadius = req.radiusKm || 3;
                    const isPlatelet = req.component === 'Platelets';

                    return (
                      <div key={req.id} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                        
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 bg-rose-50 text-[#DC2626] border border-rose-200 rounded-xl font-mono font-extrabold text-sm flex items-center justify-center shrink-0">
                              {req.bloodGroup}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-sm text-[#111827]">{req.hospital}</span>
                                {(req.bloodGroup === 'Oh' || req.bloodGroup === 'Rh-null') && (
                                  <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                                    Rare Blood Registry
                                  </span>
                                )}
                                {/* Feature 1: Platelet (SDP) Apheresis Smart Rules Clinical Tag */}
                                {isPlatelet && (
                                  <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1">
                                    <Zap className="w-3 h-3 text-blue-600" />
                                    SDP Apheresis • 90-Min Session
                                  </span>
                                )}
                                {isStockCritical && (
                                  <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3 text-rose-600" />
                                    Hospital Stock Critical
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[#4B5563]">Patient: {req.patientName}</div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1.5">
                            <span className={`text-[11px] font-semibold px-3 py-1 rounded-xl ${req.verificationStatus === 'Hospital-Verified Request' ? 'bg-[#DCFCE7] text-[#15803D] border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                              {req.verificationStatus === 'Hospital-Verified Request' ? t('hospitalVerifiedReq') : t('verificationPending')}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                              <Radio className="w-3 h-3 text-rose-600 animate-pulse" />
                              Searching within {currentRadius} km • Auto-expanding in 04:30
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs bg-[#F9FAFB] px-4 py-3 rounded-xl border border-[#E5E7EB]">
                          <div>
                            <span className="text-[#4B5563]">Units Needed: </span>
                            <span className="font-bold text-[#DC2626]">{req.unitsNeeded} Units ({req.component})</span>
                          </div>
                          <div>
                            <span className="text-[#4B5563]">{t('requiredBy')} </span>
                            <span className="font-bold text-[#111827]">{req.requiredBy}</span>
                          </div>
                        </div>

                        {/* e-RaktKosh Nearby Stock Banner */}
                        {(() => {
                          const matchingStockBank = bloodBankStockList.find(bb => {
                            const st = bb.stock[req.bloodGroup];
                            if (!st) return false;
                            return (st.wholeBlood + st.packedRbc + st.platelets) >= 2;
                          });
                          if (req.verificationStatus === 'Hospital-Verified Request' && matchingStockBank) {
                            return (
                              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                  <span>💡 2+ units currently available at <strong>{matchingStockBank.name}</strong> ({matchingStockBank.distanceKm} km away) — check bank stock before mobilizing emergency donors.</span>
                                </div>
                                <a
                                  href={`tel:${matchingStockBank.phone}`}
                                  className="px-3 py-1 bg-emerald-600 text-white font-bold text-[11px] rounded-lg shrink-0 hover:bg-emerald-700 transition-colors"
                                >
                                  Call Bank
                                </a>
                              </div>
                            );
                          }
                          return null;
                        })()}

                        <div className="flex flex-wrap items-center justify-between pt-2 gap-3">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              onClick={() => { setSelectedSlipRequest(req); setModalMode('slipModal'); }}
                              className="text-xs text-[#4B5563] hover:text-[#111827] flex items-center gap-1.5 font-medium px-2.5 py-1.5 bg-slate-50 border border-[#E5E7EB] rounded-xl"
                            >
                              <FileText className="w-4 h-4 text-[#DC2626]" />
                              <span>{t('details')}</span>
                            </button>

                            {req.verificationStatus === 'Hospital-Verified Request' && (
                              <>
                                <button
                                  onClick={() => { setSosModalRequest(req); setModalMode('sos'); }}
                                  className="text-xs text-emerald-700 hover:text-emerald-800 flex items-center gap-1 font-semibold bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200"
                                >
                                  <Share2 className="w-3.5 h-3.5" />
                                  <span>Share SOS</span>
                                </button>
                                <a
                                  href={`tel:${req.hospitalDeskPhone}`}
                                  className="px-3 py-1.5 bg-white border border-[#E5E7EB] hover:bg-slate-50 text-[#111827] font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
                                >
                                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Call Blood Bank</span>
                                </a>
                                <a
                                  href={`https://wa.me/${(req.hospitalDeskPhone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`🚨 LIFELINK HOSPITAL DISPATCH DESK\nHospital: ${req.hospital}\nRequisition ID: ${req.requisitionNumber}\nBlood Group: ${req.bloodGroup} (${req.component})\nUnits Needed: ${req.unitsNeeded}\n- Verified Indent & Secure Dispatch`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
                                >
                                  <Share2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>WhatsApp Desk</span>
                                </a>
                              </>
                            )}
                          </div>

                          <button
                            onClick={() => {
                              if (!currentUser || currentUser.role !== 'donor') {
                                showToast('Please sign in as a Donor to pledge.');
                                setAuthModalTab('donor');
                                setModalMode('authModal');
                              } else {
                                setSelectedRequestForPledge(req);
                                setModalMode('pledge');
                              }
                            }}
                            className="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
                          >
                            {t('pledgeToDonate')}
                          </button>
                        </div>

                      </div>
                    );
                  })
                ) : (
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-12 text-center text-xs text-[#4B5563] shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                    No active emergency requests found matching filters.
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: NEARBY BLOOD BANK STOCK (e-RaktKosh Sync) */}
            {mainFeedTab === 'raktkosh' && (
              <div className="space-y-6">
                <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_2px_8px_rgba(15,23,42,0.04)] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4">
                    <div>
                      <h2 className="text-base font-bold text-[#111827] flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-emerald-600" />
                        <span>Nearby Blood Bank Live Stock (e-RaktKosh Sync)</span>
                      </h2>
                      <p className="text-xs text-[#4B5563] mt-0.5">Real-time unit availability across Navi Mumbai blood banks for active emergency dispatch.</p>
                    </div>
                    <span className="bg-[#DCFCE7] text-[#15803D] border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      e-RaktKosh Live Sync • Updated 3m ago
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {bloodBankStockList.map(bb => {
                      const stockForGroup = bb.stock[filterBloodGroup === 'ALL' ? 'O+' : (filterBloodGroup as BloodGroupType)] || { wholeBlood: 2, packedRbc: 4, platelets: 2 };
                      return (
                        <div key={bb.id} className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl p-5 space-y-3 shadow-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-bold text-[#111827]">{bb.name}</h3>
                              <p className="text-[11px] text-[#4B5563]">{bb.address} · <span className="font-bold text-emerald-700">{bb.distanceKm} km away</span></p>
                            </div>
                            <span className="font-mono text-xs font-bold text-slate-700 bg-white border border-[#E5E7EB] px-2.5 py-1 rounded-xl">
                              {bb.phone}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                            <div className="bg-white p-2.5 rounded-xl border border-[#E5E7EB]">
                              <div className="text-[10px] text-[#4B5563]">Whole Blood</div>
                              <div className="font-bold font-mono text-sm text-[#DC2626] mt-0.5">{stockForGroup.wholeBlood} Units</div>
                            </div>
                            <div className="bg-white p-2.5 rounded-xl border border-[#E5E7EB]">
                              <div className="text-[10px] text-[#4B5563]">Packed RBC</div>
                              <div className="font-bold font-mono text-sm text-emerald-700 mt-0.5">{stockForGroup.packedRbc} Units</div>
                            </div>
                            <div className="bg-white p-2.5 rounded-xl border border-[#E5E7EB]">
                              <div className="text-[10px] text-[#4B5563]">Platelets</div>
                              <div className="font-bold font-mono text-sm text-blue-700 mt-0.5">{stockForGroup.platelets} Units</div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            <span className="text-[11px] text-slate-500 font-mono">Synced with State Blood Cell</span>
                            <a
                              href={`tel:${bb.phone}`}
                              className="px-4 py-2 bg-[#111827] hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                            >
                              <Phone className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Reserve / Call Bank</span>
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: AVAILABLE DONORS */}
            {mainFeedTab === 'directory' && (
              <div className="space-y-4">
                {/* Prominent Map / List Switcher */}
                <div className="flex flex-wrap items-center justify-between bg-white border border-[#E5E7EB] rounded-2xl p-2.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)] gap-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setDirectoryViewMode('list')}
                      className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${directoryViewMode === 'list' ? 'bg-[#111827] text-white shadow-xs' : 'text-[#4B5563] hover:bg-slate-100'}`}
                    >
                      List View ({filteredDonors.length})
                    </button>
                    <button
                      onClick={() => setDirectoryViewMode('map')}
                      className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all ${directoryViewMode === 'map' ? 'bg-[#DC2626] text-white shadow-xs' : 'text-[#4B5563] hover:bg-slate-100'}`}
                    >
                      <Radar className="w-3.5 h-3.5" />
                      <span>Map Radar View</span>
                    </button>
                  </div>
                  <div className="text-[11px] text-[#4B5563] px-2 font-medium">
                    🛡️ Privacy Protected: Exact home addresses & phone numbers hidden
                  </div>
                </div>

                {directoryViewMode === 'map' ? (
                  <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#111827]">Interactive Neighborhood Proximity Map</h3>
                        <p className="text-xs text-[#4B5563]">Centered on DY Patil Hospital (Nerul) with 2 km and 5 km dashed radar rings.</p>
                      </div>
                      <div className="flex items-center gap-3 text-[11px]">
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Eligible Now</span>
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span> Gold / Platinum</span>
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block"></span> Cooldown</span>
                      </div>
                    </div>

                    {/* Rich Vector Canvas Map Container */}
                    <div className="bg-slate-900 rounded-2xl p-6 relative h-[380px] overflow-hidden border border-slate-800 flex items-center justify-center shadow-inner">
                      {/* Grid background & coastal vector lines */}
                      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-40"></div>
                      <div className="absolute inset-0 border border-slate-800 pointer-events-none"></div>

                      {/* Concentric Radar Rings */}
                      <div className="absolute w-44 h-44 rounded-full border border-slate-700/80 border-dashed"></div>
                      <div className="absolute w-72 h-72 rounded-full border border-slate-700/50 border-dashed"></div>
                      <div className="absolute w-96 h-96 rounded-full border border-slate-700/25"></div>

                      {/* Neighborhood Sector Labels */}
                      <div className="absolute top-4 left-6 text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">Vashi Sector 17</div>
                      <div className="absolute top-4 right-6 text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">CBD Belapur Sector 11</div>
                      <div className="absolute bottom-4 left-6 text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">Nerul Sector 15 (Hub)</div>
                      <div className="absolute bottom-4 right-6 text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">Kharghar Sector 12</div>

                      {/* Center Hospital Pin */}
                      <div className="z-20 flex flex-col items-center">
                        <div className="w-10 h-10 bg-[#DC2626] text-white rounded-full shadow-lg flex items-center justify-center ring-4 ring-red-500/30 animate-pulse">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-bold text-white mt-1.5 bg-slate-950/80 px-2.5 py-0.5 rounded-full border border-slate-700">
                          DY Patil Hospital (Hub)
                        </span>
                      </div>

                      {/* Donor Pins mapped dynamically */}
                      {filteredDonors.map((donor, idx) => {
                        const angle = (idx * 51) + (donor.distanceKm * 18);
                        const radius = Math.min(145, 55 + (donor.distanceKm * 24));
                        const xOffset = Math.cos((angle * Math.PI) / 180) * radius;
                        const yOffset = Math.sin((angle * Math.PI) / 180) * radius;

                        const eligibility = calculateEligibility(donor.lastDonationDate, donor.age, donor.isAvailable, false);
                        const tier = getDonorTier(donor);
                        const isSelected = selectedMapDonor?.id === donor.id;

                        let pinColorBg = 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400';
                        if (!eligibility.isEligible) {
                          pinColorBg = 'bg-slate-700 hover:bg-slate-600 text-slate-300 border-slate-600';
                        } else if (tier.name.includes('Gold') || tier.name.includes('Platinum')) {
                          pinColorBg = 'bg-amber-600 hover:bg-amber-500 text-white border-amber-400';
                        }

                        return (
                          <button
                            key={donor.id}
                            onClick={() => setSelectedMapDonor(donor)}
                            style={{
                              transform: `translate(${xOffset}px, ${yOffset}px)`
                            }}
                            className={`absolute z-30 px-3 py-1 rounded-xl text-[10px] font-mono font-bold shadow-md transition-all flex items-center gap-1.5 border ${pinColorBg} ${isSelected ? 'ring-2 ring-white scale-110 z-40' : ''}`}
                          >
                            <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                            <span>{donor.donorCode} ({donor.distanceKm}km)</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Selected Donor Floating Info Card */}
                    {selectedMapDonor ? (
                      <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-11 h-11 bg-rose-50 text-[#DC2626] border border-rose-200 rounded-xl font-mono font-extrabold text-xs flex items-center justify-center shrink-0">
                            {selectedMapDonor.bloodGroup}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-xs text-[#111827]">{selectedMapDonor.donorCode}</span>
                              <span className="text-[10px] text-[#4B5563]">· {selectedMapDonor.city}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-md border border-emerald-200">
                                {selectedMapDonor.distanceKm} km away
                              </span>
                            </div>
                            <div className="text-[11px] text-[#4B5563] mt-0.5">
                              Status: <span className="font-bold text-emerald-700">{calculateEligibility(selectedMapDonor.lastDonationDate, selectedMapDonor.age, selectedMapDonor.isAvailable, false).statusLabel}</span> · Phone & exact street address hidden.
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() => { setSelectedDonorForHistory(selectedMapDonor); setModalMode('donorHistory'); }}
                            className="px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
                          >
                            View History / Pledge
                          </button>
                          <button
                            onClick={() => setSelectedMapDonor(null)}
                            className="text-slate-400 hover:text-slate-600 p-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center text-xs text-[#4B5563] py-3 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB]">
                        💡 Click any anonymized donor pin on the radar map above to inspect details securely.
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredDonors.length > 0 ? (
                      filteredDonors.map(donor => {
                        const eligibility = calculateEligibility(donor.lastDonationDate, donor.age, donor.isAvailable, false);
                        const tier = getDonorTier(donor);
                        const isRare = donor.bloodGroup === 'Oh' || donor.bloodGroup === 'Rh-null' || donor.bloodGroup === 'AB-' || donor.bloodGroup === 'B-';

                        return (
                          <div key={donor.id} className={`${tier.cardStyle} rounded-2xl p-4.5 flex items-center justify-between gap-4 transition-all`}>
                            
                            <div className="flex items-center gap-4">
                              <div className="w-11 h-11 bg-rose-50 text-[#DC2626] border border-rose-200 rounded-xl font-mono font-extrabold text-xs flex items-center justify-center shrink-0">
                                {donor.bloodGroup}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-sm text-[#111827]">{donor.donorCode}</span>
                                  <span className="text-xs text-[#4B5563]">· {donor.city}</span>
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${tier.badgeColor}`}>
                                    {tier.name}
                                  </span>
                                  {isRare && (
                                    <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                                      Rare Blood Registry
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-[#4B5563] font-mono mt-0.5">
                                  {donor.distanceKm} km away · {donor.donationHistory.length} Verified Donations
                                </div>
                              </div>
                            </div>

                            <div className="text-center">
                              <span className={`inline-block px-3 py-1 text-xs font-bold rounded-xl ${eligibility.isEligible ? 'bg-[#DCFCE7] text-[#15803D] border border-emerald-200' : 'bg-slate-100 text-[#4B5563] border border-slate-200'}`}>
                                {eligibility.statusLabel}
                              </span>
                            </div>

                            <div>
                              <button
                                onClick={() => { setSelectedDonorForHistory(donor); setModalMode('donorHistory'); }}
                                className="text-xs font-semibold text-[#DC2626] hover:underline"
                              >
                                {t('viewHistory')}
                              </button>
                            </div>

                          </div>
                        );
                      })
                    ) : (
                      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-12 text-center text-xs text-[#4B5563] shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                        No donors found matching criteria.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* PASSES VIEW */}
        {activeSecondaryTab === 'passes' && (
          <div className="space-y-6">
            <h1 className="text-lg font-bold font-heading text-[#111827]">My Hospital Gate Passes</h1>
            {pledges.length > 0 ? (
              <div className="space-y-4">
                {pledges.map(p => (
                  <div key={p.id} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                    <div className="flex justify-between items-center border-b border-[#E5E7EB] pb-2">
                      <div>
                        <div className="text-[10px] text-[#4B5563] font-mono">Donor ID</div>
                        <div className="font-mono font-bold text-sm text-[#15803D]">{p.donorCode}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-[#4B5563] font-mono">Passcode</div>
                        <div className="font-mono font-bold text-base text-[#DC2626]">{p.passcode}</div>
                      </div>
                    </div>
                    
                    <div className="text-xs space-y-1">
                      <div>Hospital: <span className="font-bold">{p.hospitalName}</span></div>
                      <div>Desk Phone: <span className="font-mono font-bold">{p.hospitalDeskPhone}</span></div>
                    </div>

                    {/* Feature 2: Live Donor Arrival Status Pill in Gate Pass Modal / View */}
                    <div className="bg-[#F9FAFB] p-4 rounded-xl border border-[#E5E7EB] space-y-2">
                      <div className="text-[11px] font-bold text-[#111827] uppercase tracking-wider">Live Donor Arrival Status</div>
                      <div className="flex items-center gap-2">
                        {(['Pledged', 'On the Way (ETA 20m)', 'Arrived at Blood Bank'] as const).map((step) => {
                          const isActive = p.arrivalStatus === step;
                          return (
                            <button
                              key={step}
                              onClick={() => {
                                setPledges(pledges.map(item => item.id === p.id ? { ...item, arrivalStatus: step } : item));
                                showToast(`Arrival status updated to: ${step}`);
                              }}
                              className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all ${
                                isActive ? 'bg-[#DC2626] text-white border-transparent shadow-xs' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {step}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-1">
                      <button
                        onClick={() => {
                          const thread = chatThreads.find(t => t.donorCode === p.donorCode);
                          if (thread) {
                            setActiveChatThreadId(thread.id);
                          } else {
                            const newThread: ChatThread = {
                              id: `thread-${p.requestId}-${p.id}`,
                              requestId: p.requestId,
                              requestTitle: `Gate Pass Thread - ${p.hospitalName}`,
                              donorId: currentUser?.id || 'donor-1',
                              donorCode: p.donorCode,
                              hospitalName: p.hospitalName,
                              requisitionNumber: 'REQ-DY-2026-8841',
                              status: 'Active',
                              lastMessageTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                              unreadCount: 0
                            };
                            setChatThreads(prev => [newThread, ...prev]);
                            setActiveChatThreadId(newThread.id);
                          }
                          setModalMode('chatInbox');
                        }}
                        className="w-full py-2.5 bg-rose-50 border border-rose-200 text-[#DC2626] font-bold text-xs rounded-xl hover:bg-rose-100 transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Message Hospital Desk</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center text-xs text-[#4B5563] shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                No gate passes generated yet.
              </div>
            )}
          </div>
        )}

        {/* HOSPITAL DESK VIEW */}
        {activeSecondaryTab === 'desk' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-bold font-heading text-[#111827]">Hospital Verification Desk</h1>
                <p className="text-xs text-[#4B5563]">Track live incoming donor arrivals & verify requisitions.</p>
              </div>
              <span className="bg-[#DCFCE7] text-[#15803D] border border-emerald-200 px-3.5 py-1.5 rounded-xl text-xs font-bold">DY Patil Blood Bank</span>
            </div>

            {/* Live Incoming Donors Status Monitor */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-3 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
              <div className="text-xs font-bold text-[#111827] uppercase tracking-wider flex items-center justify-between">
                <span>Live Incoming Donor Arrivals (Real-Time Sync)</span>
                <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Connected to Gate Passes
                </span>
              </div>
              <div className="space-y-2">
                {pledges.length > 0 ? (
                  pledges.map(pl => (
                    <div key={pl.id} className="bg-[#F9FAFB] p-3 rounded-xl border border-[#E5E7EB] flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-[#111827]">{pl.donorCode}</span> ({pl.donorName}) · <span className="font-bold text-[#DC2626]">{pl.bloodGroup}</span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        pl.arrivalStatus === 'Arrived at Blood Bank' ? 'bg-emerald-100 text-emerald-800' :
                        pl.arrivalStatus === 'On the Way (ETA 20m)' ? 'bg-blue-100 text-blue-800' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {pl.arrivalStatus || 'Pledged'}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-500 italic py-2">No active donor arrivals currently in transit.</div>
                )}
              </div>
            </div>

            {/* Hospital Blood Bank Live Component Stock Panel */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-3 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
              <div className="text-xs font-bold text-[#111827] uppercase tracking-wider flex items-center justify-between">
                <span>Current Blood Bank Stock Panel</span>
                <span className="text-[11px] text-[#4B5563] font-normal">Click status to toggle inventory level</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {Object.entries(hospitalStock).map(([component, status]) => (
                  <div key={component} className="bg-[#F9FAFB] p-3.5 rounded-xl border border-[#E5E7EB] flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-[#111827]">{component}</div>
                      <div className="text-[10px] text-[#4B5563]">Inventory status</div>
                    </div>
                    <button
                      onClick={() => {
                        const nextStatus = status === 'Adequate' ? 'Low' : status === 'Low' ? 'Critical' : 'Adequate';
                        setHospitalStock({ ...hospitalStock, [component]: nextStatus });
                        showToast(`Updated ${component} stock level to ${nextStatus}`);
                      }}
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg transition-colors ${
                        status === 'Adequate' ? 'bg-emerald-100 text-emerald-800' :
                        status === 'Low' ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800 animate-pulse'
                      }`}
                    >
                      {status}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Consent-Gated Donor Contact Vault & DPDP Audit Log */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                <div>
                  <h3 className="text-sm font-bold text-[#111827] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Consent-Gated Donor Contact Vault (Hospital Desk Only)</span>
                  </h3>
                  <p className="text-xs text-[#4B5563]">Phone numbers remain hidden by default. Access is strictly audited under DPDP compliance.</p>
                </div>
                <span className="bg-emerald-50 text-emerald-800 text-[11px] font-bold px-3 py-1 rounded-xl border border-emerald-200 font-mono">
                  DPDP Compliant Access
                </span>
              </div>

              <div className="space-y-3">
                {donors.filter(donor => {
                  const hasPledged = pledges.some(p => p.donorId === donor.id || p.donorCode === donor.donorCode);
                  const hasActiveCriticalReq = requests.some(r => r.status === 'Active' && r.verificationStatus === 'Hospital-Verified Request' && r.bloodGroup === donor.bloodGroup && (hospitalStock[r.component] === 'Critical' || r.unitsNeeded >= 3));
                  const isOptedInCritical = donor.criticalOptIn !== false && hasActiveCriticalReq;
                  return hasPledged || isOptedInCritical;
                }).length > 0 ? (
                  donors.filter(donor => {
                    const hasPledged = pledges.some(p => p.donorId === donor.id || p.donorCode === donor.donorCode);
                    const hasActiveCriticalReq = requests.some(r => r.status === 'Active' && r.verificationStatus === 'Hospital-Verified Request' && r.bloodGroup === donor.bloodGroup && (hospitalStock[r.component] === 'Critical' || r.unitsNeeded >= 3));
                    const isOptedInCritical = donor.criticalOptIn !== false && hasActiveCriticalReq;
                    return hasPledged || isOptedInCritical;
                  }).map(donor => {
                    const isRevealed = hospitalRevealedContacts[donor.id];
                    const rawPhone = privateVault[donor.id] || '+91 98200 12345';
                    const matchedReq = requests.find(r => r.bloodGroup === donor.bloodGroup && r.status === 'Active');

                    return (
                      <div key={donor.id} className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-rose-50 text-[#DC2626] border border-rose-200 rounded-xl font-mono font-extrabold text-xs flex items-center justify-center shrink-0">
                            {donor.bloodGroup}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-[#111827]">{donor.donorCode}</span>
                              <span className="text-[11px] text-[#4B5563]">· {donor.city}</span>
                              <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-md">
                                {donor.distanceKm} km away
                              </span>
                            </div>
                            <div className="text-[11px] text-[#4B5563] mt-0.5">
                              {pledges.some(p => p.donorId === donor.id || p.donorCode === donor.donorCode) ? '✓ Pledged to active request' : '⚡ Critical Emergency Opt-In'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          {isRevealed ? (
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                                {rawPhone}
                              </span>
                              <a
                                href={`tel:${rawPhone}`}
                                className="px-3 py-1.5 bg-[#DC2626] text-white font-bold text-xs rounded-lg shadow-xs hover:bg-red-700 flex items-center gap-1"
                              >
                                <Phone className="w-3 h-3" />
                                <span>Call</span>
                              </a>
                              <a
                                href={`https://wa.me/${rawPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${donor.donorCode}, DY Patil Blood Bank is contacting you regarding an urgent blood requirement.`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 bg-emerald-600 text-white font-bold text-xs rounded-lg shadow-xs hover:bg-emerald-700 flex items-center gap-1"
                              >
                                <Share2 className="w-3 h-3" />
                                <span>WhatsApp</span>
                              </a>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                const reqId = matchedReq?.requisitionNumber || 'REQ-DY-2026-8841';
                                const newLog = {
                                  id: Math.random().toString(36).substring(2, 9),
                                  donorCode: donor.donorCode,
                                  hospitalName: currentUser?.hospitalName || 'DY Patil Blood Bank',
                                  requisitionId: reqId,
                                  timestamp: new Date().toLocaleTimeString(),
                                  phone: rawPhone
                                };
                                setContactAuditLogs([newLog, ...contactAuditLogs]);
                                setHospitalRevealedContacts({ ...hospitalRevealedContacts, [donor.id]: true });
                                showToast(`DPDP Audit Logged: Contact accessed for ${donor.donorCode}`);
                              }}
                              className="px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                            >
                              <ShieldCheck className="w-4 h-4" />
                              <span>View Direct Donor Contact (Logged)</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-xs text-slate-500 italic py-3 text-center bg-[#F9FAFB] rounded-xl border border-[#E5E7EB]">
                    No pledged or consented critical donors currently available for contact reveal.
                  </div>
                )}
              </div>

              {/* DPDP Audit Trail */}
              {contactAuditLogs.length > 0 && (
                <div className="border-t border-[#E5E7EB] pt-3 space-y-2">
                  <div className="text-[11px] font-bold text-[#111827] uppercase tracking-wider">Live DPDP Audit Log Trail</div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto text-[11px] font-mono text-slate-600">
                    {contactAuditLogs.map(log => (
                      <div key={log.id} className="bg-slate-50 p-2 rounded-lg border border-slate-200 flex items-center justify-between">
                        <span>Contact accessed by <strong className="text-slate-900">{log.hospitalName}</strong> at {log.timestamp} for Requisition <strong className="text-rose-600">{log.requisitionId}</strong> (Donor: {log.donorCode})</span>
                        <span className="text-emerald-700 font-bold">Logged ✓</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {requests.map(req => (
                <div key={req.id} className="bg-white border border-[#E5E7EB] rounded-2xl p-5 flex items-center justify-between gap-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                  <div>
                    <div className="font-bold text-sm text-[#111827]">{req.patientName} ({req.bloodGroup})</div>
                    <div className="text-xs text-[#4B5563]">Req: {req.requisitionNumber} · Status: {req.verificationStatus}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setSelectedSlipRequest(req); setModalMode('slipModal'); }}
                      className="px-3 py-2 bg-slate-100 text-[#111827] font-semibold text-xs rounded-xl hover:bg-slate-200"
                    >
                      Inspect Slip
                    </button>
                    {req.verificationStatus !== 'Hospital-Verified Request' && (
                      <button
                        onClick={() => handleApproveRequest(req.id)}
                        className="px-3.5 py-2 bg-[#15803D] text-white font-bold text-xs rounded-xl hover:bg-emerald-700 shadow-xs"
                      >
                        Approve
                      </button>
                    )}
                    {req.status === 'Active' && (
                      <button
                        onClick={() => handleMarkFulfilled(req.id)}
                        className="px-3.5 py-2 bg-[#111827] text-white font-bold text-xs rounded-xl hover:bg-slate-800 shadow-xs"
                      >
                        Mark Completed & Verify
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DONOR PROFILE & VERIFIED DOCUMENTS VAULT VIEW */}
        {activeSecondaryTab === 'profile' && currentUser?.role === 'donor' && (() => {
          const donorObj = donors.find(d => d.id === currentUser.id || d.donorCode === currentUser.code) || donors[0];
          const tier = getDonorTier(donorObj);
          const eligibility = calculateEligibility(donorObj.lastDonationDate, donorObj.age, donorObj.isAvailable, false);
          
          return (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-bold font-heading text-[#111827]">Donor Profile & Verification Vault</h1>
                  <p className="text-xs text-[#4B5563]">Manage your secure lab reports, DPDP ID hash token, and medical recovery cooldown.</p>
                </div>
                <button
                  onClick={() => setActiveSecondaryTab('feed')}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#111827] text-xs font-bold rounded-xl transition-colors"
                >
                  ← Back to Directory
                </button>
              </div>

              {/* Profile Summary Card */}
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_2px_8px_rgba(15,23,42,0.04)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-rose-50 text-[#DC2626] border border-rose-200 rounded-2xl font-mono font-black text-base flex items-center justify-center shrink-0">
                      {donorObj.bloodGroup}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-[#111827]">{donorObj.name}</h2>
                        <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">{donorObj.donorCode}</span>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md ${tier.badgeColor}`}>
                          {tier.name}
                        </span>
                      </div>
                      <p className="text-xs text-[#4B5563] mt-0.5">{donorObj.city} · Age {donorObj.age} · <span className="font-bold text-[#15803D]">{donorObj.donationHistory.length} Verified Donations</span></p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-[#4B5563] font-mono">Current Status</div>
                    <div className={`text-xs font-bold px-3 py-1 rounded-xl inline-block mt-1 ${eligibility.isEligible ? 'bg-[#DCFCE7] text-[#15803D] border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                      {eligibility.statusLabel}
                    </div>
                  </div>
                </div>

                {/* 90-Day Cooldown Tracker */}
                {(() => {
                  const daysRemaining = eligibility.nextEligibleObj ? Math.max(0, Math.ceil((eligibility.nextEligibleObj.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))) : 0;
                  return (
                    <div className="bg-[#F9FAFB] p-4 rounded-xl border border-[#E5E7EB] space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold text-[#111827]">
                        <span>90-Day Medical Recovery Cooldown Tracker</span>
                        <span className="font-mono text-[#DC2626]">{daysRemaining} days remaining</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div className="bg-[#DC2626] h-full rounded-full transition-all" style={{ width: `${Math.max(0, Math.min(100, ((90 - daysRemaining) / 90) * 100))}%` }}></div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-[#4B5563]">
                        <span>Last Donation: {donorObj.lastDonationDate}</span>
                        <span>Next Eligible: {eligibility.nextEligibleDate}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Verified Documents & Eligibility Vault Card */}
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_2px_8px_rgba(15,23,42,0.04)] space-y-5">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#111827] flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      <span>Verified Documents & Eligibility Vault</span>
                    </h3>
                    <p className="text-xs text-[#4B5563]">Encrypted lab reports & cryptographic ID deduplication for safe hospital dispatch.</p>
                  </div>
                  <span className="bg-emerald-50 text-emerald-800 text-[11px] font-bold px-3 py-1 rounded-xl border border-emerald-200 font-mono">
                    DPDP Vault Secure
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Row 1: Blood Group Lab Report / Donor Card */}
                  <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 bg-emerald-50 text-[#15803D] border border-emerald-200 rounded-xl flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-[#111827]">Blood Group Lab Report / Donor Card</span>
                          {donorObj.bloodReportName ? (
                            <span className="bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Lab Verified</span>
                            </span>
                          ) : (
                            <span className="bg-amber-50 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-md border border-amber-200">
                              Pending Upload
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#4B5563] font-mono mt-0.5">
                          {donorObj.bloodReportName || 'No lab report attached'} {donorObj.bloodReportDate ? `· Uploaded ${donorObj.bloodReportDate}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {donorObj.bloodReportName ? (
                        <button
                          onClick={() => {
                            setSelectedReportDonor(donorObj);
                            setModalMode('reportModal');
                          }}
                          className="px-3.5 py-2 bg-white border border-[#E5E7EB] hover:bg-slate-50 text-[#111827] font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#DC2626]" />
                          <span>View / Replace Report</span>
                        </button>
                      ) : (
                        <label className="px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors">
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Upload Blood Report</span>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (ev) => {
                                  const updatedDonors = donors.map(d => d.id === donorObj.id ? {
                                    ...d,
                                    bloodReportName: file.name,
                                    bloodReportDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                                    bloodReportDataUrl: ev.target?.result as string,
                                    bloodReportStatus: 'Lab Verified' as const
                                  } : d);
                                  setDonors(updatedDonors);
                                  showToast(`Blood Group Lab Report uploaded: ${file.name}`);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Identity & Cooldown Deduplication Token (DPDP Safe) */}
                  <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-[#111827]">Identity & Cooldown Deduplication Token (DPDP Safe)</span>
                          <span className="bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Identity Hash Verified</span>
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-700 mt-0.5 bg-white px-2.5 py-1 rounded border border-slate-200 inline-block">
                          SHA-256: {(donorObj.aadhaarToken || 'e3b0c44298fc1c...').substring(0, 16)}...{donorObj.aadhaarToken?.slice(-4) || 'b855'}
                        </div>
                        <div className="text-[11px] text-[#4B5563] mt-1">
                          Raw ID discarded after browser hashing to enforce the 90-day medical recovery cooldown.
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const newId = prompt('Enter new 12-digit Aadhaar / VID for re-verification hash:');
                          if (newId && /^\d{12}$/.test(newId.replace(/\s+/g, ''))) {
                            hashAadhaar(newId).then(hash => {
                              const updatedDonors = donors.map(d => d.id === donorObj.id ? {
                                ...d,
                                aadhaarToken: hash,
                                maskedAadhaar: `XXXX-XXXX-${newId.slice(-4)}`
                              } : d);
                              setDonors(updatedDonors);
                              showToast('Identity successfully re-verified & SHA-256 hash updated!');
                            });
                          } else if (newId) {
                            showToast('Invalid 12-digit Aadhaar number format.');
                          }
                        }}
                        className="px-3.5 py-2 bg-white border border-[#E5E7EB] hover:bg-slate-50 text-[#111827] font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                        <span>Update / Re-verify ID</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Donation History Section */}
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_2px_8px_rgba(15,23,42,0.04)] space-y-4">
                <h3 className="text-sm font-bold text-[#111827]">Verified Donation History ({donorObj.donationHistory.length})</h3>
                <div className="space-y-2">
                  {donorObj.donationHistory.map((h, i) => (
                    <div key={i} className="bg-[#F9FAFB] p-3.5 rounded-xl border border-[#E5E7EB] flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-[#111827]">{h.hospital}</div>
                        <div className="text-[#4B5563] font-mono">{h.date}</div>
                      </div>
                      <span className="font-bold text-[#DC2626] font-mono">{h.units} Unit Donated</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E5E7EB] py-6 px-6 text-xs text-[#4B5563]">
        <div className="max-w-[880px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>{t('helpline')}</div>
          <div>{t('sbtcVerified')}</div>
        </div>
      </footer>

      {/* MODALS */}
      {modalMode === 'authModal' && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB]">
            <button onClick={() => setModalMode('none')} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-[#111827]">Sign In / Register</h3>

            <div className="space-y-3">
              <button onClick={handleQuickDemoDonor} className="w-full py-2.5 bg-[#DC2626] text-white font-bold text-xs rounded-xl shadow-xs">
                {t('quickDemoDonorBtn')}
              </button>
              <button onClick={handleQuickDemoHospital} className="w-full py-2.5 bg-[#111827] text-white font-bold text-xs rounded-xl shadow-xs">
                {t('quickDemoHospBtn')}
              </button>
            </div>

            <div className="border-t border-[#E5E7EB] pt-4 space-y-3">
              <h4 className="text-xs font-bold text-[#111827]">New Donor Registration</h4>
              <form onSubmit={handleDonorRegisterSubmit} className="space-y-2.5">
                <input
                  type="text"
                  required
                  placeholder={t('fullName')}
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select value={regBloodGroup} onChange={(e) => setRegBloodGroup(e.target.value as BloodGroupType)} className="px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs">
                    {allBloodGroupsList.map(bg => <option key={bg} value={bg}>{bg === 'Oh' ? 'Bombay (Oh)' : bg === 'Rh-null' ? 'Rh-null' : bg}</option>)}
                  </select>
                  <input
                    type="number"
                    required
                    min={18}
                    max={65}
                    value={regAge}
                    onChange={(e) => setRegAge(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs"
                    placeholder="Age (18+)"
                  />
                </div>
                <input
                  type="password"
                  required
                  maxLength={12}
                  placeholder={t('aadhaarVid12')}
                  value={regAadhaar}
                  onChange={(e) => setRegAadhaar(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-mono"
                />
                <input
                  type="text"
                  required
                  placeholder={t('mobileVault')}
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-[#111827] mb-1">Blood Group Lab Report (PDF / JPG / PNG)</label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setRegBloodReportName(file.name);
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          setRegBloodReportDataUrl(ev.target?.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="w-full px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs text-slate-600"
                  />
                  {regBloodReportName && (
                    <div className="text-[10px] text-emerald-700 font-mono mt-1">✓ Attached: {regBloodReportName}</div>
                  )}
                </div>
                <label className="flex items-center gap-2.5 cursor-pointer text-[11px] text-[#4B5563]">
                  <input
                    type="checkbox"
                    checked={regDpdpConsent}
                    onChange={(e) => setRegDpdpConsent(e.target.checked)}
                    className="w-4 h-4 text-[#DC2626] rounded"
                  />
                  <span>{t('dpdpConsentText')}</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-[11px] text-[#4B5563]">
                  <input
                    type="checkbox"
                    checked={regCriticalOptIn}
                    onChange={(e) => setRegCriticalOptIn(e.target.checked)}
                    className="w-4 h-4 text-[#DC2626] rounded"
                  />
                  <span>Allow verified hospitals to call during critical emergencies (Opt-In)</span>
                </label>
                <button type="submit" className="w-full py-2.5 bg-[#111827] text-white font-bold text-xs rounded-xl shadow-xs">
                  {t('registerSecureDonorAccount')}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {modalMode === 'postRequest' && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB] max-h-[90vh] overflow-y-auto">
            <button onClick={() => setModalMode('none')} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-[#111827]">Post Emergency Request</h3>
            <p className="text-xs text-[#4B5563]">Upload hospital blood requisition form photo for automated OCR scanning & verification.</p>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 text-xs text-emerald-900 font-bold flex items-center justify-between">
              <span>⚡ Fast Guest Mode • No Account Required</span>
              <button
                type="button"
                onClick={() => {
                  setReqPatientName('Ramesh Gawde');
                  setReqAttendantName('Sunil Gawde (Brother)');
                  setReqAttendantPhone('+91 98200 99887');
                  setExtractedReqId('REQ-GUEST-2026-8841');
                  setUploadedSlipName('Hospital_Emergency_Slip.pdf');
                  setUploadedSlipDataUrl('https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=400&auto=format&fit=crop&q=80');
                  setOcrStampDetected(true);
                  showToast('Quick-filled sample guest emergency request!');
                }}
                className="text-[11px] text-emerald-700 bg-white px-2.5 py-1 rounded-lg border border-emerald-300 hover:bg-emerald-100 font-bold"
              >
                ⚡ Quick-Fill Sample Data
              </button>
            </div>

            <form onSubmit={handlePostRequestSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">Patient Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Gawde"
                  value={reqPatientName}
                  onChange={(e) => setReqPatientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">Attendant Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sunil Gawde"
                    value={reqAttendantName}
                    onChange={(e) => setReqAttendantName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">Attendant Contact *</label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98200 12345"
                    value={reqAttendantPhone}
                    onChange={(e) => setReqAttendantPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-mono"
                  />
                  <div className="text-[10px] text-slate-500 mt-0.5">Hidden from public; visible to Hospital Desk.</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">{t('bloodGroup')}</label>
                  <select value={reqBloodGroup} onChange={(e) => setReqBloodGroup(e.target.value as BloodGroupType)} className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium">
                    {allBloodGroupsList.map(bg => <option key={bg} value={bg}>{bg === 'Oh' ? 'Bombay (Oh)' : bg === 'Rh-null' ? 'Rh-null' : bg}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">Component *</label>
                  <select value={reqComponent} onChange={(e) => setReqComponent(e.target.value as any)} className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium">
                    <option value="Whole Blood">Whole Blood</option>
                    <option value="Packed RBC">Packed RBC</option>
                    <option value="Platelets">Platelets (SDP Apheresis)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">{t('unitsNeeded')}</label>
                  <input type="number" min={1} max={10} value={reqUnits} onChange={(e) => setReqUnits(Number(e.target.value))} className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">{t('requiredBy')}</label>
                  <input type="text" value={reqRequiredBy} onChange={(e) => setReqRequiredBy(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs" placeholder="Today, 8:00 PM" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">{t('hospitalName')}</label>
                <select value={reqHospital} onChange={(e) => setReqHospital(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs font-medium">
                  <option value="DY Patil Hospital (Nerul)">DY Patil Hospital (Nerul)</option>
                  <option value="Apollo Hospitals (CBD Belapur)">Apollo Hospitals (CBD Belapur)</option>
                  <option value="Terna Speciality Hospital (Nerul)">Terna Speciality Hospital (Nerul)</option>
                  <option value="MGM Hospital (Vashi)">MGM Hospital (Vashi)</option>
                  <option value="Fortis Hiranandani Hospital (Vashi)">Fortis Hiranandani Hospital (Vashi)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#111827]">Upload Hospital Blood Requisition Slip (Photo) *</label>
                
                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center bg-[#F9FAFB] hover:bg-slate-50 transition-colors relative cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    required
                    onChange={handleSlipPhotoUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="space-y-2 flex flex-col items-center">
                    <div className="h-10 w-10 rounded-full bg-rose-50 text-[#DC2626] flex items-center justify-center">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold text-[#111827]">Click or drag requisition slip photo here</div>
                    <div className="text-[11px] text-[#4B5563]">Supports JPG, PNG, WEBP with hospital stamp & seal</div>
                  </div>
                </div>

                {isScanningSlip && (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-900 flex items-center gap-3 animate-pulse">
                    <Loader2 className="w-5 h-5 text-[#DC2626] animate-spin shrink-0" />
                    <div>
                      <div className="font-bold">OCR System Scan in Progress</div>
                      <div className="text-rose-700">{scanProgressText}</div>
                    </div>
                  </div>
                )}

                {extractedReqId && !isScanningSlip && (
                  <div className="bg-[#DCFCE7] border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1.5 text-emerald-900">
                        <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                        <span>OCR Extraction Successful</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                        {extractedReqId}
                      </span>
                    </div>
                    <div className="text-[11px] text-emerald-800">
                      ✓ Hospital Stamp & Authorized Signature Detected. Ready for live posting.
                    </div>
                    {uploadedSlipDataUrl && (
                      <div className="mt-2 flex items-center gap-3 bg-white p-2 rounded-lg border border-emerald-200">
                        <img src={uploadedSlipDataUrl} alt="Requisition Slip Thumbnail" className="w-12 h-12 object-cover rounded-md" />
                        <span className="font-mono text-[11px] text-slate-700 truncate">{uploadedSlipName}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalMode('none')}
                  className="px-4 py-2.5 bg-slate-100 text-[#111827] font-semibold text-xs rounded-xl"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={!extractedReqId || isScanningSlip}
                  className="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
                >
                  Post Emergency Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Guest Confirmation Modal with Tracking ID */}
      {modalMode === 'guestConfirmation' && latestGuestTrackingId && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB] text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-base font-bold text-[#111827]">Emergency Request Posted (Fast Guest Mode)</h3>
            <p className="text-xs text-[#4B5563]">
              Published to the live Emergency Requests board with an amber <span className="font-bold text-amber-700">Verification Pending (Awaiting Hospital Desk)</span> badge.
            </p>

            <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl p-4 space-y-2 text-left">
              <div className="text-[10px] font-mono text-slate-500 uppercase">Guest Tracking ID (No Password Needed)</div>
              <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200">
                <span className="font-mono font-bold text-sm text-[#DC2626]">{latestGuestTrackingId}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(latestGuestTrackingId);
                    showToast('Guest Tracking ID copied to clipboard!');
                  }}
                  className="px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-2xs hover:bg-slate-800"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy ID</span>
                </button>
              </div>
              <div className="text-[11px] text-slate-600">
                Save this tracking ID. You can check when the hospital blood bank desk approves your requisition slip and when donors pledge.
              </div>
            </div>

            <button
              onClick={() => {
                setModalMode('none');
                setMainFeedTab('requests');
                setActiveSecondaryTab('feed');
              }}
              className="w-full py-2.5 bg-[#DC2626] hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
            >
              View Live Requests Board
            </button>
          </div>
        </div>
      )}

      {modalMode === 'pledge' && selectedRequestForPledge && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB]">
            <button onClick={() => setModalMode('none')} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-[#111827]">Pledge to Donate</h3>
            <div className="bg-[#DCFCE7] p-3.5 rounded-xl text-xs text-[#15803D] font-bold border border-emerald-200">
              {t('mandatorySafetyChecklist')}
            </div>
            <form onSubmit={handlePledgeSubmit} className="space-y-2.5 text-xs">
              <label className="flex items-center gap-2.5">
                <input type="checkbox" checked={checkWeight} onChange={(e) => setCheckWeight(e.target.checked)} className="w-4 h-4 text-[#DC2626] rounded" />
                <span>{t('weightCheck')}</span>
              </label>
              <label className="flex items-center gap-2.5">
                <input type="checkbox" checked={checkHemo} onChange={(e) => setCheckHemo(e.target.checked)} className="w-4 h-4 text-[#DC2626] rounded" />
                <span>{t('hemoCheck')}</span>
              </label>
              <label className="flex items-center gap-2.5">
                <input type="checkbox" checked={checkNoFever} onChange={(e) => setCheckNoFever(e.target.checked)} className="w-4 h-4 text-[#DC2626] rounded" />
                <span>{t('feverCheck')}</span>
              </label>
              <button type="submit" className="w-full py-2.5 bg-[#DC2626] text-white font-bold rounded-xl mt-3 shadow-xs">
                {t('generateGatePass')}
              </button>
            </form>
          </div>
        </div>
      )}

      {modalMode === 'gatePass' && latestGatePass && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB] text-center">
            <ShieldCheck className="w-10 h-10 text-[#15803D] mx-auto" />
            <h3 className="text-base font-bold text-[#111827]">Gate Pass Generated</h3>
            <div className="bg-[#111827] text-white p-4 rounded-xl text-xs space-y-2">
              <div>Donor ID: <span className="font-mono font-bold text-emerald-400">{latestGatePass.donorCode}</span></div>
              <div>Passcode: <span className="font-mono font-bold text-rose-400">{latestGatePass.passcode}</span></div>
              <div>Hospital Desk: <span className="font-mono">{latestGatePass.hospitalDeskPhone}</span></div>
            </div>
            <button onClick={() => setModalMode('none')} className="w-full py-2.5 bg-[#111827] text-white text-xs rounded-xl font-bold shadow-xs">
              Close
            </button>
          </div>
        </div>
      )}

      {modalMode === 'donorHistory' && selectedDonorForHistory && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB]">
            <button onClick={() => setModalMode('none')} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111827]">{selectedDonorForHistory.name} ({selectedDonorForHistory.donorCode})</h3>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${getDonorTier(selectedDonorForHistory).badgeColor}`}>
                {getDonorTier(selectedDonorForHistory).name}
              </span>
            </div>

            <div className="text-xs space-y-2 max-h-60 overflow-y-auto">
              {selectedDonorForHistory.donationHistory.map((h, i) => (
                <div key={i} className="bg-[#F9FAFB] p-3 rounded-xl border border-[#E5E7EB] flex justify-between">
                  <div>
                    <div className="font-bold text-[#111827]">{h.hospital}</div>
                    <div className="text-[#4B5563]">{h.date}</div>
                  </div>
                  <span className="font-bold text-[#DC2626]">{h.units} Unit</span>
                </div>
              ))}
            </div>

            {(getDonorTier(selectedDonorForHistory).name.includes('Platinum') || getDonorTier(selectedDonorForHistory).name.includes('Gold')) && (
              <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-amber-900">Hospital Appreciation Certificate</div>
                  <div className="text-[11px] text-amber-700">Official LifeLink Life-Saver Citation</div>
                </div>
                <button
                  onClick={() => showToast('Appreciation Certificate PDF downloaded successfully!')}
                  className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            )}

            <button onClick={() => setModalMode('none')} className="w-full py-2.5 bg-[#111827] text-white text-xs rounded-xl font-bold shadow-xs">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Feature 3: Post-Donation Recovery & Milestone Card Modal */}
      {modalMode === 'recoveryCard' && completedDonationDonor && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB]">
            <button onClick={() => setModalMode('none')} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 bg-emerald-50 text-[#15803D] rounded-full flex items-center justify-center mx-auto border border-emerald-200">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#111827]">Donation Completed & Verified!</h3>
              <p className="text-xs text-[#4B5563]">Recovery & Impact Summary for {completedDonationDonor.name}</p>
            </div>

            <div className="bg-[#F9FAFB] p-4 rounded-xl border border-[#E5E7EB] space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[#4B5563]">Updated Milestone Tier:</span>
                <span className={`font-bold px-2.5 py-0.5 rounded-md ${getDonorTier(completedDonationDonor).badgeColor}`}>
                  {getDonorTier(completedDonationDonor).name}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#4B5563]">Total Verified Donations:</span>
                <span className="font-mono font-bold text-[#111827]">{completedDonationDonor.donationHistory.length} Units</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#4B5563]">Next Eligible Date:</span>
                <span className="font-mono font-bold text-[#15803D]">
                  {calculateEligibility(completedDonationDonor.lastDonationDate, completedDonationDonor.age, completedDonationDonor.isAvailable).nextEligibleDate}
                </span>
              </div>
            </div>

            {/* 3-Point 24-Hour Post-Donation Recovery Guide */}
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl space-y-2 text-xs text-rose-950">
              <div className="font-bold flex items-center gap-1.5 text-rose-900">
                <Heart className="w-4 h-4 text-[#DC2626] fill-rose-600" />
                <span>24-Hour Post-Donation Recovery Guide</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-rose-900 text-[11px]">
                <li>Hydrate thoroughly (drink at least 2 liters of water over the next 24 hours).</li>
                <li>Maintain an iron-rich diet (spinach, pomegranate, dates, or lean proteins).</li>
                <li>Avoid heavy workouts, weight lifting, or strenuous exercise for 24 hours.</li>
              </ul>
            </div>

            <button onClick={() => setModalMode('none')} className="w-full py-2.5 bg-[#111827] text-white text-xs rounded-xl font-bold shadow-xs">
              Acknowledge & Close
            </button>
          </div>
        </div>
      )}

      {/* Requisition Slip Inspection Modal */}
      {modalMode === 'slipModal' && selectedSlipRequest && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB]">
            <button onClick={() => setModalMode('none')} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-[#111827]">Hospital Requisition Slip Inspection</h3>
            
            <div className="text-xs space-y-2 bg-[#F9FAFB] p-4 rounded-xl border border-[#E5E7EB]">
              <div>Patient: <span className="font-bold">{selectedSlipRequest.patientName}</span></div>
              <div>Hospital: <span className="font-bold">{selectedSlipRequest.hospital}</span></div>
              <div>Requisition ID: <span className="font-mono font-bold text-rose-600">{selectedSlipRequest.requisitionNumber}</span></div>
              <div>Stamp Status: <span className="font-bold text-emerald-700">✓ Hospital Stamp & Signature Verified</span></div>
              
              {selectedSlipRequest.requisitionSlipDataUrl ? (
                <div className="mt-3 space-y-1">
                  <div className="text-[11px] font-bold text-slate-600">Attached Slip Photo:</div>
                  <img src={selectedSlipRequest.requisitionSlipDataUrl} alt="Requisition Slip" className="w-full h-48 object-cover rounded-xl border border-slate-200" />
                </div>
              ) : (
                <div className="p-4 bg-slate-100 rounded-xl text-center text-slate-500 italic">
                  Official Hospital Requisition Document ({selectedSlipRequest.requisitionSlipName || 'Slip.pdf'})
                </div>
              )}

              <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between">
                <span className="text-slate-500">Search Radius:</span>
                <button
                  onClick={() => handleSimulateRadiusExpansion(selectedSlipRequest.id)}
                  className="px-2.5 py-1 bg-rose-50 text-[#DC2626] font-bold text-[11px] rounded-lg border border-rose-200 hover:bg-rose-100"
                >
                  Simulate Radius Expansion ({selectedSlipRequest.radiusKm || 3} km)
                </button>
              </div>
            </div>

            <button onClick={() => setModalMode('none')} className="w-full py-2.5 bg-[#111827] text-white text-xs rounded-xl font-bold shadow-xs">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Neighborhood Radar View Modal */}
      {modalMode === 'radar' && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB]">
            <button onClick={() => setModalMode('none')} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <Radar className="w-5 h-5 text-[#DC2626]" />
              <h3 className="text-base font-bold text-[#111827]">Neighborhood Proximity Radar View</h3>
            </div>
            <p className="text-xs text-[#4B5563]">
              Stylized proximity radar centered on DY Patil Hospital (Nerul) showing 2 km and 5 km sector rings with anonymized donor IDs (exact addresses private).
            </p>

            <div className="bg-slate-900 rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden h-72 border border-slate-800">
              <div className="absolute w-36 h-36 rounded-full border border-slate-700"></div>
              <div className="absolute w-60 h-60 rounded-full border border-slate-700/60"></div>
              <div className="absolute w-80 h-80 rounded-full border border-slate-700/30"></div>
              
              <div className="z-10 bg-[#DC2626] text-white p-2 rounded-full shadow-lg flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="z-10 text-[10px] font-bold text-white mt-2">DY Patil Hospital (Hub)</span>

              <div className="absolute top-12 left-24 bg-emerald-500 text-white text-[10px] font-mono px-2 py-0.5 rounded-full shadow">
                DNR-4821 (2.4 km)
              </div>
              <div className="absolute bottom-14 right-20 bg-emerald-500 text-white text-[10px] font-mono px-2 py-0.5 rounded-full shadow">
                DNR-BOM-01 (3.1 km)
              </div>
              <div className="absolute top-20 right-28 bg-emerald-500 text-white text-[10px] font-mono px-2 py-0.5 rounded-full shadow">
                DNR-9012 (5.1 km)
              </div>
            </div>

            <button onClick={() => setModalMode('none')} className="w-full py-2.5 bg-[#111827] text-white text-xs rounded-xl font-bold shadow-xs">
              Close Radar
            </button>
          </div>
        </div>
      )}

      {/* One-Tap Verified SOS Share Card Preview Modal */}
      {modalMode === 'sos' && sosModalRequest && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB]">
            <button onClick={() => setModalMode('none')} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-bold text-[#111827]">Verified SOS Emergency Message</h3>
            </div>
            <p className="text-xs text-[#4B5563]">
              Formatted for WhatsApp & emergency broadcast networks with verified hospital stamp.
            </p>

            <div className="bg-[#F0FDF4] border border-emerald-200 rounded-xl p-4 font-mono text-xs text-emerald-950 space-y-2">
              <div className="font-bold text-emerald-800">🚨 LIFELINK VERIFIED URGENT SOS 🚨</div>
              <div>Blood Group Needed: <span className="font-bold text-red-600">{sosModalRequest.bloodGroup}</span> ({sosModalRequest.component})</div>
              <div>Units Required: <span className="font-bold">{sosModalRequest.unitsNeeded} Units</span></div>
              <div>Hospital: <span className="font-bold">{sosModalRequest.hospital}</span></div>
              <div>Hospital Desk Phone: <span className="font-bold">{sosModalRequest.hospitalDeskPhone}</span></div>
              <div>Requisition No: <span className="font-bold">{sosModalRequest.requisitionNumber}</span></div>
              <div className="text-[10px] text-emerald-700 pt-1 border-t border-emerald-200">✓ State Blood Transfusion Council Verified Indent</div>
            </div>

            <button
              onClick={() => {
                const message = `🚨 LIFELINK VERIFIED URGENT SOS 🚨\nBlood Group: ${sosModalRequest.bloodGroup} (${sosModalRequest.component})\nUnits: ${sosModalRequest.unitsNeeded}\nHospital: ${sosModalRequest.hospital}\nDesk Phone: ${sosModalRequest.hospitalDeskPhone}\nRequisition: ${sosModalRequest.requisitionNumber}\n✓ Verified by Hospital Blood Bank`;
                navigator.clipboard.writeText(message);
                showToast('WhatsApp SOS Message copied to clipboard!');
                setModalMode('none');
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl font-bold flex items-center justify-center gap-2 shadow-xs"
            >
              <Copy className="w-4 h-4" />
              <span>Copy WhatsApp SOS Message</span>
            </button>
          </div>
        </div>
      )}

      {/* Blood Group Lab Report Preview & Replace Modal */}
      {modalMode === 'reportModal' && selectedReportDonor && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-4 border border-[#E5E7EB]">
            <button onClick={() => setModalMode('none')} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-[#111827]">Blood Group Lab Report Preview</h3>
            
            <div className="bg-[#F9FAFB] p-4 rounded-xl border border-[#E5E7EB] space-y-3 text-xs">
              <div>Donor Code: <span className="font-mono font-bold">{selectedReportDonor.donorCode}</span></div>
              <div>Report File: <span className="font-bold text-[#DC2626]">{selectedReportDonor.bloodReportName}</span></div>
              <div>Verification Date: <span className="font-mono">{selectedReportDonor.bloodReportDate}</span></div>
              <div>Status: <span className="font-bold text-emerald-700">✓ Lab Stamp & Pathology Seal Verified</span></div>

              {selectedReportDonor.bloodReportDataUrl ? (
                <div className="mt-2 space-y-1">
                  <div className="text-[11px] font-bold text-slate-600">Document Image:</div>
                  <img src={selectedReportDonor.bloodReportDataUrl} alt="Lab Report" className="w-full h-48 object-cover rounded-xl border border-slate-200" />
                </div>
              ) : (
                <div className="p-4 bg-slate-100 rounded-xl text-center text-slate-500 italic">
                  Official Pathology Lab Report ({selectedReportDonor.bloodReportName}) — Verified by State Blood Cell.
                </div>
              )}

              <div className="pt-2">
                <label className="w-full py-2.5 bg-[#111827] hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5 transition-colors">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  <span>Replace Lab Report</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          const updatedDonors = donors.map(d => d.id === selectedReportDonor.id ? {
                            ...d,
                            bloodReportName: file.name,
                            bloodReportDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                            bloodReportDataUrl: ev.target?.result as string,
                            bloodReportStatus: 'Lab Verified' as const
                          } : d);
                          setDonors(updatedDonors);
                          setSelectedReportDonor({
                            ...selectedReportDonor,
                            bloodReportName: file.name,
                            bloodReportDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                            bloodReportDataUrl: ev.target?.result as string,
                            bloodReportStatus: 'Lab Verified'
                          });
                          showToast(`Lab report replaced successfully: ${file.name}`);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <button onClick={() => setModalMode('none')} className="w-full py-2.5 bg-[#111827] text-white text-xs rounded-xl font-bold shadow-xs">
              Close Preview
            </button>
          </div>
        </div>
      )}

      {/* Hospital-Donor Masked Inbox Modal */}
      {modalMode === 'chatInbox' && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl relative border border-[#E5E7EB] flex flex-col h-[88vh] max-h-[680px] overflow-hidden">
            
            {/* 1. Single Compact Top Bar (Title + Zero-Leakage Badge + Close) */}
            <div className="bg-white px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between shrink-0 gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#DC2626]" />
                <h3 className="text-sm font-bold text-[#111827]">Masked Coordination Inbox</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-200 hidden sm:inline-block">
                  🛡️ Zero-Leakage Privacy
                </span>
                <button onClick={() => setModalMode('none')} className="text-slate-400 hover:text-slate-600 p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Active Thread Single-Line Header Strip (Saving 120px height) */}
            {activeChatThreadId && (() => {
              const currentTh = chatThreads.find(t => t.id === activeChatThreadId);
              if (!currentTh) return null;
              const isUserHospital = currentUser?.role === 'hospital';

              return (
                <div className="bg-[#F9FAFB] px-4 py-2 border-b border-[#E5E7EB] flex items-center justify-between text-xs shrink-0 gap-2">
                  <div className="flex items-center gap-2 truncate">
                    <button
                      onClick={() => {
                        const currentIndex = chatThreads.findIndex(t => t.id === activeChatThreadId);
                        const nextThread = chatThreads[(currentIndex + 1) % chatThreads.length];
                        if (nextThread) setActiveChatThreadId(nextThread.id);
                      }}
                      className="font-bold text-[#111827] hover:text-[#DC2626] flex items-center gap-1 truncate"
                      title="Click to switch active thread"
                    >
                      <span>← Thread: {currentTh.donorCode} • {currentTh.hospitalName}</span>
                      <span className="font-mono font-bold text-rose-600">({currentTh.requisitionNumber})</span>
                    </button>
                  </div>

                  {isUserHospital && currentTh.status === 'Active' && (
                    <button
                      onClick={() => {
                        const matchingDonor = donors.find(d => d.donorCode === currentTh.donorCode);
                        if (matchingDonor) {
                          const rawPhone = privateVault[matchingDonor.id] || '+91 98200 12345';
                          const newLog = {
                            id: Math.random().toString(36).substring(2, 9),
                            donorCode: matchingDonor.donorCode,
                            hospitalName: currentUser?.hospitalName || 'DY Patil Blood Bank',
                            requisitionId: currentTh.requisitionNumber,
                            timestamp: new Date().toLocaleTimeString(),
                            phone: rawPhone
                          };
                          setContactAuditLogs([newLog, ...contactAuditLogs]);
                          showToast(`Emergency Contact Revealed & Audited: ${rawPhone}`);
                        }
                      }}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg shadow-2xs shrink-0 flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3 h-3" />
                      <span>Reveal Phone</span>
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Single Compact 1-Line Privacy Notice Banner */}
            <div className="bg-amber-50 border-b border-amber-200 px-3 py-1 text-[10px] text-amber-900 font-medium flex items-center gap-1.5 shrink-0 truncate">
              <Lock className="w-3 h-3 text-amber-700 shrink-0" />
              <span className="truncate">Privacy-Protected Coordination Thread • Personal mobile numbers remain masked.</span>
            </div>

            {/* Message History Box (Guaranteed min-h-[260px] flex-1 overflow-y-auto) */}
            <div className="flex-1 min-h-[260px] overflow-y-auto p-3 sm:p-4 space-y-2.5 bg-[#F9FAFB]">
              {activeChatThreadId ? (() => {
                const currentTh = chatThreads.find(t => t.id === activeChatThreadId);
                const threadMsgs = chatMessages.filter(m => m.threadId === activeChatThreadId);

                return threadMsgs.length > 0 ? (
                  threadMsgs.map(msg => {
                    const isHospitalMsg = msg.senderRole === 'hospital';
                    return (
                      <div key={msg.id} className={`flex flex-col ${isHospitalMsg ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[85%] p-3 rounded-2xl text-xs space-y-1 shadow-2xs ${
                          isHospitalMsg 
                            ? 'bg-rose-50 border border-rose-100 text-slate-800 rounded-br-xs' 
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                        }`}>
                          <div className="text-[10px] font-bold text-slate-600">{isHospitalMsg ? 'Hospital Desk' : `Donor (${currentTh?.donorCode})`}</div>
                          <div className="leading-relaxed">{msg.text}</div>
                          <div className="text-[9px] text-right text-slate-400 font-mono">{msg.timestamp}</div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center text-xs text-slate-500 py-12">
                    No messages yet in this thread. Use quick replies or type below to coordinate securely.
                  </div>
                );
              })() : (
                <div className="flex items-center justify-center h-full text-xs text-slate-500">
                  Select an active requisition thread.
                </div>
              )}
            </div>

            {/* Bottom Pinned Bar: Horizontal Scrolling Quick Replies Strip + Input */}
            {activeChatThreadId && (() => {
              const currentTh = chatThreads.find(t => t.id === activeChatThreadId);
              const isUserHospital = currentUser?.role === 'hospital';
              if (currentTh?.status !== 'Active') {
                return (
                  <div className="bg-slate-100 p-3 text-center text-xs text-slate-600 font-bold border-t border-[#E5E7EB] shrink-0">
                    🔒 Request Completed • Thread Archived for Privacy
                  </div>
                );
              }

              return (
                <div className="bg-white border-t border-[#E5E7EB] p-2.5 sm:p-3 space-y-2 shrink-0">
                  {/* Single Horizontal Scrolling Quick Replies Row */}
                  <div className="flex flex-nowrap overflow-x-auto gap-1.5 py-1 px-0.5 scrollbar-none">
                    {(isUserHospital ? [
                      'Blood Bank is on 2nd Floor, Wing B',
                      'Cross-matching kit ready for your arrival',
                      'Thank you — please bring valid photo ID',
                      'Kit ready',
                      'Have photo ID'
                    ] : [
                      '📍 On my way — 15m',
                      '🏢 Wing B, 2nd Floor',
                      '🧪 Kit ready',
                      '🆔 Have photo ID',
                      '👍 Arrived at desk',
                      'On my way — ETA 15 mins',
                      'At hospital main gate — which floor?',
                      'Confirming I have eaten & hydrated'
                    ]).map(reply => (
                      <button
                        key={reply}
                        onClick={() => {
                          const newMsg: ChatMessage = {
                            id: `msg-${Date.now()}`,
                            threadId: activeChatThreadId!,
                            senderRole: isUserHospital ? 'hospital' : 'donor',
                            senderName: isUserHospital ? (currentUser?.name || 'Hospital Desk') : currentTh.donorCode,
                            text: reply,
                            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          };
                          setChatMessages(prev => [...prev, newMsg]);
                          setChatThreads(chatThreads.map(t => t.id === activeChatThreadId ? { ...t, lastMessageTime: newMsg.timestamp } : t));
                        }}
                        className="px-3 py-1.5 bg-slate-50 border border-[#E5E7EB] hover:bg-slate-100 text-[11px] font-semibold text-slate-700 rounded-full shrink-0 transition-colors"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>

                  {/* Text Input & Send Button */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type a secure message..."
                      value={newChatMessageText}
                      onChange={(e) => setNewChatMessageText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newChatMessageText.trim()) {
                          const newMsg: ChatMessage = {
                            id: `msg-${Date.now()}`,
                            threadId: activeChatThreadId!,
                            senderRole: isUserHospital ? 'hospital' : 'donor',
                            senderName: isUserHospital ? (currentUser?.name || 'Hospital Desk') : currentTh.donorCode,
                            text: newChatMessageText.trim(),
                            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          };
                          setChatMessages(prev => [...prev, newMsg]);
                          setChatThreads(chatThreads.map(t => t.id === activeChatThreadId ? { ...t, lastMessageTime: newMsg.timestamp } : t));
                          setNewChatMessageText('');
                        }
                      }}
                      className="flex-1 px-3.5 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl text-xs text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                    />
                    <button
                      onClick={() => {
                        if (newChatMessageText.trim()) {
                          const newMsg: ChatMessage = {
                            id: `msg-${Date.now()}`,
                            threadId: activeChatThreadId!,
                            senderRole: isUserHospital ? 'hospital' : 'donor',
                            senderName: isUserHospital ? (currentUser?.name || 'Hospital Desk') : currentTh.donorCode,
                            text: newChatMessageText.trim(),
                            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          };
                          setChatMessages(prev => [...prev, newMsg]);
                          setChatThreads(chatThreads.map(t => t.id === activeChatThreadId ? { ...t, lastMessageTime: newMsg.timestamp } : t));
                          setNewChatMessageText('');
                        }
                      }}
                      className="px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </button>
                  </div>
                </div>
              );
            })()}

          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#111827] text-white px-4 py-3 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
