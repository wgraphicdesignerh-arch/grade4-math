/* ========================================================= */
/* إعدادات المزامنة السحابية (Firebase Firestore)             */
/* الصقي projectId و apiKey من مشروع Firebase ثم اجعلي        */
/* enabled: true ليظهر كل الطلاب من أجهزتهم تلقائياً          */
/* عند المعلمة داخل صفحة «ملخص الطلاب».                      */
/* ========================================================= */
window.FIREBASE_CONFIG = {
  enabled: false,
  projectId: '',
  apiKey: '',
  collection: 'students'
};
