import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, runTransaction } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";
// Your Firebase Config
const firebaseConfig = {
    apiKey: "AIzaSyBOQxkkSNenLIUfiDlaGJYAPZhqPxycKiM",
    authDomain: "master-fsssg.firebaseapp.com",
    projectId: "master-fsssg",
    storageBucket: "master-fsssg.appspot.com",
    messagingSenderId: "1060173610204",
    appId: "1:1060173610204:web:f83e69c7a6010aec7b0819"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
let cropper = null;
let photoBase64 = null;
const mastersBySpecialty = {
    "Droit Privé": ["Droit Privée (DPR)", "Droit de l'entreprise et des affaires (DEA)", "Droit des affaires foncières (DAF)"],
    "Droit Public": ["Droit Public (DPU)"],
    "Droit": ["Droit Public (DPU)"],
    "Informatique": ["Informatique (DCSD)", "E- commerce: Cybernétique & Marketing (CM)", "Fouille, analyse et visualisation des données (FAVD)"],
    "Informatique de Gestion": ["Informatique (DCSD)", "Entrepreneuriat et Management des Projets Agricoles et Agroalimentaires (MP2)"],
    "Ingénieur en Informatique": ["Informatique (DCSD)", "E- commerce: Cybernétique & Marketing (CM)", "Fouille, analyse et visualisation des données (FAVD)"],
    "Marketing": ["Marketing (MKT)", "Management du sport (MS)", "Entrepreneuriat et Management des Projets Agricoles et Agroalimentaires (MP2)"],
    "Sciences Économiques": ["Politiques Economiques et Développement Régional (PEDR)", "Finance (FIN)"],
    "Économie": ["Monnaies, Finance et Banque (MFB)", "Commerce Et Affaires Internationales (CAI)", "Entrepreneuriat et Management des Projets Agricoles et Agroalimentaires (MP2)", "Banque et Assurance (BA)"],
    "Économétrie": ["Politiques Economiques et Développement Régional (PEDR)"],
    "Méthodes Quantitatives": ["Politiques Economiques et Développement Régional (PEDR)"],
    "Monnaie, Finance et Banque": ["Monnaies, Finance et Banque (MFB)"],
    "Économie et Finances internationales": ["Monnaies, Finance et Banque (MFB)"],
    "Économie Managériale et industrielle": ["Monnaies, Finance et Banque (MFB)"],
    "Économie Quantitative": ["Monnaies, Finance et Banque (MFB)"],
    "Finance": ["Monnaies, Finance et Banque (MFB)", "Finance (FIN)", "Entrepreneuriat et Management des Projets Agricoles et Agroalimentaires (MP2)", "Banque et Assurance (BA)"],
    "Sciences Comptables": ["Finance (FIN)"],
    "Hautes Études Commerciales": ["Finance (FIN)", "Management du sport (MS)"],
    "Gestion": ["Commerce Et Affaires Internationales (CAI)", "Entrepreneuriat et Management des Projets Agricoles et Agroalimentaires (MP2)", "Banque et Assurance (BA)"],
    "Commerce International": ["Commerce Et Affaires Internationales (CAI)"],
    "Comptabilité": ["comptabilité contrôle audit (CCA)"],
    "IAG": ["E- commerce: Cybernétique & Marketing (CM)", "Fouille, analyse et visualisation des données (FAVD)"],
    "Business Computing": ["E- commerce: Cybernétique & Marketing (CM)", "Fouille, analyse et visualisation des données (FAVD)"],
    "Sport": ["Management du sport (MS)"],
    "Management": ["Management du sport (MS)", "Entrepreneuriat et Management des Projets Agricoles et Agroalimentaires (MP2)"],
    "Entreprenariat": ["Entrepreneuriat et Management des Projets Agricoles et Agroalimentaires (MP2)"],
    "Agriculture": ["Entrepreneuriat et Management des Projets Agricoles et Agroalimentaires (MP2)"],
    "Agronomie": ["Entrepreneuriat et Management des Projets Agricoles et Agroalimentaires (MP2)"],
};
const masterForAll = "Économie sociale et solidaire (ESS)";
const allSpecialties = Object.keys(mastersBySpecialty);
//
// في ملف script.js
//
const tunisiaData = {
    "أريانة": ["أريانة المدينة", "حي التضامن", "قلعة الأندلس", "المنيهلة", "رواد", "سكرة", "سيدي ثابت"],
    "باجة": ["باجة الجنوبية", "باجة الشمالية", "عمدون", "قبلاط", "مجاز الباب", "نفزة", "تبرسق", "تستور", "تيبار"],
    "بن عروس": ["بن عروس", "بومهل البساتين", "الزهراء", "فوشانة", "حمام الأنف", "حمام الشط", "المحمدية", "المدينة الجديدة", "مرناق", "المروج", "رادس", "مقرين"],
    "بنزرت": ["بنزرت الجنوبية", "بنزرت الشمالية", "جرزونة", "جومين", "ماطر", "منزل بورقيبة", "منزل جميل", "غزالة", "رأس الجبل", "سجنان", "تينجة", "أوتيك", "العالية", "جورة"],
    "قابس": ["قابس المدينة", "قابس الغربية", "قابس الجنوبية", "غنوش", "الحامة", "المطوية", "منزل الحبيب", "مارث", "مطماطة", "مطماطة الجديدة"],
    "قفصة": ["قفصة الشمالية", "قفصة الجنوبية", "القصر", "القطار", "الرديف", "السند", "أم العرائس", "سيدي عيش", "بلخير", "المظيلة", "زركين"],
    "جندوبة": ["جندوبة", "جندوبة الشمالية", "بوسالم", "طبرقة", "عين دراهم", "فرنانة", "غار الدماء", "وادي مليز", "بلطة بوعوان"],
    "القيروان": ["القيروان الشمالية", "القيروان الجنوبية", "بوحجلة", "الشبيكة", "الشراردة", "حفوز", "حاجب العيون", "نصر الله", "العلا", "الوسلاتية", "السبيخة", "منزل المهيري", "عين جلولة"],
    "القصرين": ["القصرين الشمالية", "القصرين الجنوبية", "الزهور", "العيون", "فريانة", "فوسانة", "حاسي الفريد", "حيدرة", "جدليان", "ماجل بلعباس", "سبيطلة", "سبيبة", "تالة"],
    "قبلي": ["قبلي الشمالية", "قبلي الجنوبية", "دوز الشمالية", "دوز الجنوبية", "الفوار", "سوق الأحد", "رجيم معتوق"],
    "الكاف": ["الكاف الشرقية", "الكاف الغربية", "الدهماني", "الجريصة", "القلعة الخصباء", "قلعة سنان", "السرس", "نابر", "ساقية سيدي يوسف", "تاجروين", "القصور", "الطويرف"],
    "المهدية": ["المهدية", "بومرداس", "الجم", "أولاد الشامخ", "شربان", "هبيرة", "قصور الساف", "السواسي", "سيدي علوان", "ملولش", "البرادعة", "الشعيبة"],
    "منوبة": ["منوبة", "دوار هيشر", "وادي الليل", "الجديدة", "المرناقية", "البطان", "طبربة", "برج العامري"],
    "مدنين": ["مدنين الشمالية", "مدنين الجنوبية", "بن قردان", "بني خداش", "جربة أجيم", "جربة حومة السوق", "جربة ميدون", "سيدي مخلوف", "جرجيس"],
    "المنستير": ["المنستير", "بنبلة", "بني حسان", "جمال", "قصيبة المديوني", "قصر هلال", "الساحلين", "صيادة لمطة بوحجر", "طبلبة", "زرمدين", "المكنين", "الوردانين"],
    "نابل": ["نابل", "بني خيار", "بني خلاد", "بوعرقوب", "دار شعبان الفهري", "قرمبالية", "الحمامات", "الهوارية", "قليبية", "منزل بوزلفة", "منزل تميم", "الميدة", "سليمان", "تاكلسة", "الهوارية"],
    "صفاقس": ["صفاقس الغربية", "صفاقس الجنوبية", "صفاقس المدينة", "ساقية الدائر", "ساقية الزيت", "بئر علي بن خليفة", "العامرة", "عقارب", "الغريبة", "الحنشة", "منزل شاكر", "قرقنة", "الصخيرة", "طينة", "المحرس", "جبنيانة"],
    "سيدي بوزيد": ["سيدي بوزيد الشرقية", "سيدي بوزيد الغربية", "بئر الحفي", "سبالة أولاد عسكر", "جلمة", "المزونة", "الرقاب", "سيدي علي بن عون", "أولاد حفوز", "منزل بوزيان", "السوق الجديد", "المكارم"],
    "سليانة": ["سليانة الشمالية", "سليانة الجنوبية", "برقو", "بوعرادة", "العروسة", "الكريب", "قعفور", "كسرى", "مكثر", "الروحية", "سيدي بورويس"],
    "سوسة": ["سوسة جوهرة", "سوسة المدينة", "سوسة سيدي عبد الحميد", "سوسة الرياض", "حمام سوسة", "أكودة", "القلعة الكبرى", "القلعة الصغرى", "مساكن", "سيدي بوعلي", "سيدي الهاني", "كندار", "النفيضة", "بوفيشة", "هرقلة"],
    "تطاوين": ["تطاوين الشمالية", "تطاوين الجنوبية", "بئر الأحمر", "ذهيبة", "غمراسن", "رمادة", "الصمار"],
    "توزر": ["توزر", "دقاش", "حزوة", "نفطة", "تمغزة", "الحامة من الجريد"],
    "تونس": ["تونس المدينة", "باب بحر", "باب السويقة", "باردو", "السيجومي", "الزهروني", "العمران", "العمران الأعلى", "الوردية", "التحرير", "المنزه", "الكبارية", "قرطاج", "المرسى", "حلق الوادي", "الكرم", "سيدي حسين", "جبل الجلود"],
    "زغوان": ["زغوان", "بئر مشارقة", "الفحص", "الناظور", "صواف", "الزريبة"]
};
onAuthStateChanged(auth, async (user) => {
    // --- START OF NEW CODE ---
    const onAdminPage = window.location.pathname.includes("admin.html");
    if (onAdminPage) {
        return; // If we are on the admin page, do nothing and let admin.js handle it.
    }
    
    const onAppPage = window.location.pathname.includes("application.html");
    if (user) {
        // User is signed in, let's check their role before redirecting.
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists() && userSnap.data().role === 'admin') {
            // This is an admin, redirect to admin page.
            window.location.href = "admin.html";
        } else {
            // This is a student, redirect to student application page.
            if (!onAppPage) {
                window.location.href = "application.html";
            } else {
                // If already on the app page, just load their data.
                document.getElementById('app-page-container').style.display = 'block';
                loadApplicationData(user);
            }
        }
    } else {
        // User is not signed in.
        // If they are on a protected page (like application), redirect to login.
        if (onAppPage) {
            window.location.href = "index.html";
        }
    }
    // --- END OF NEW CODE ---
});
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('app-page-container')) {
        setupApplicationPageListeners();
    }
    if (document.getElementById('login-page-container')) {
        setupLoginPageListeners();
    }
});
function setupLoginPageListeners() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    document.getElementById('show-signup').addEventListener('click', (e) => { e.preventDefault(); loginForm.style.display = 'none'; signupForm.style.display = 'block'; });
    document.getElementById('show-login').addEventListener('click', (e) => { e.preventDefault(); signupForm.style.display = 'none'; loginForm.style.display = 'block'; });
    document.getElementById('login-btn').addEventListener('click', handleLogin);
    document.getElementById('signup-btn').addEventListener('click', handleSignup);
    const forgotPasswordLink = document.getElementById('forgot-password-link');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', handleForgotPassword);
    }
    const togglePasswordVisibility = (inputId, toggleId) => {
        const passwordInput = document.getElementById(inputId);
        const toggleIcon = document.getElementById(toggleId);
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleIcon.classList.remove('fa-eye-slash');
            toggleIcon.classList.add('fa-eye');
        } else {
            passwordInput.type = 'password';
            toggleIcon.classList.remove('fa-eye');
            toggleIcon.classList.add('fa-eye-slash');
        }
    };
    document.getElementById('toggle-login-password').addEventListener('click', () => togglePasswordVisibility('login-password', 'toggle-login-password'));
    document.getElementById('toggle-signup-password').addEventListener('click', () => togglePasswordVisibility('signup-password', 'toggle-signup-password'));
}

async function handleForgotPassword(e) {
    e.preventDefault(); // لمنع تحديث الصفحة
    const email = prompt("الرجاء إدخال بريدك الإلكتروني المسجل لدينا لإرسال رابط إعادة تعيين كلمة المرور:");
    
    if (!email) {
        return; // يتوقف إذا لم يكتب المستخدم شيئًا أو ضغط على "إلغاء"
    }
    
    try {
        await sendPasswordResetEmail(auth, email);
        showNotification("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني. الرجاء تفقد صندوق الوارد.");
    } catch (error) {
        console.error("Error sending password reset email:", error);
        if (error.code === 'auth/user-not-found') {
            showNotification("هذا البريد الإلكتروني غير مسجل لدينا.", "error");
        } else {
            showNotification("حدث خطأ أثناء محاولة إرسال البريد.", "error");
        }
    }
}

function setupApplicationPageListeners() {
    document.getElementById('edit-btn').addEventListener('click', () => { document.getElementById('dashboard').style.display = 'none'; document.getElementById('application-form').style.display = 'block'; });
    document.getElementById('cancel-edit-btn').addEventListener('click', () => { document.getElementById('application-form').style.display = 'none'; document.getElementById('dashboard').style.display = 'block'; });
    document.getElementById('logout-btn').addEventListener('click', () => signOut(auth));
    document.getElementById('application-form').addEventListener('submit', handleFormSubmit);
    document.getElementById('download-pdf-btn').addEventListener('click', handleDownloadPdf);
    document.getElementById('gouvernorat').addEventListener('change', populateCities);
    document.getElementById('delete-photo-btn').addEventListener('click', deletePhoto);
    document.getElementById('diplome-nature').addEventListener('change', updateStudyYears);
    document.getElementById('diplome-specialite').addEventListener('change', updateMasterChoices);
    const photoUpload = document.getElementById('photo-upload');
    const photoPreview = document.getElementById('photo-preview');
    const cropBtn = document.getElementById('crop-btn');
    const deleteBtn = document.getElementById('delete-photo-btn');
    photoUpload.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                photoPreview.src = e.target.result;
                photoPreview.style.display = 'block';
                cropBtn.style.display = 'inline-block';
                deleteBtn.style.display = 'none';
                if (cropper) cropper.destroy();
                cropper = new Cropper(photoPreview, { aspectRatio: 1 / 1, viewMode: 1, dragMode: 'move', background: false, autoCropArea: 0.8 });
            }
            reader.readAsDataURL(file);
        }
    });
    cropBtn.addEventListener('click', () => {
        if (cropper) {
            const croppedCanvas = cropper.getCroppedCanvas({ width: 250, height: 250 });
            photoBase64 = croppedCanvas.toDataURL("image/jpeg", 0.75);
            photoPreview.src = photoBase64;
            cropper.destroy();
            cropBtn.style.display = 'none';
            deleteBtn.style.display = 'inline-block';
        }
    });
    // --- NEW LOGIC FOR UPLOADCARE WIDGETS ---
    const diplomaWidget = uploadcare.Widget('#diploma-uploadcare');
    const gradesWidget = uploadcare.Widget('#grades-uploadcare');
    const bacWidget = uploadcare.Widget('#bac-uploadcare');
    const cinWidget = uploadcare.Widget('#cin-uploadcare');
    
    diplomaWidget.onUploadComplete(fileInfo => {
        displayUploadedFileLink('diploma', fileInfo.cdnUrl, fileInfo.name);
    });
    gradesWidget.onUploadComplete(fileInfo => {
        displayUploadedFileLink('grades', fileInfo.cdnUrl, fileInfo.name);
    });
    bacWidget.onUploadComplete(fileInfo => {
        displayUploadedFileLink('bac', fileInfo.cdnUrl, fileInfo.name);
    });
    cinWidget.onUploadComplete(fileInfo => {
        displayUploadedFileLink('cin', fileInfo.cdnUrl, fileInfo.name);
    });
}
async function handleDownloadPdf() {
    const downloadBtn = document.getElementById('download-pdf-btn');
    const originalBtnHTML = downloadBtn.innerHTML;
    
    downloadBtn.disabled = true;
    downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحضير...';
    try {
        const user = auth.currentUser;
        if (!user) throw new Error("User not logged in.");
        const docRef = doc(db, "applications", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            await new Promise(resolve => setTimeout(() => {
                generatePDF(docSnap.data());
                resolve();
            }, 50));
        } else {
            showNotification("لا توجد بيانات لإنشاء ملف PDF", "error");
        }
    } catch (error) {
        console.error("Failed to generate PDF:", error);
        showNotification("حدث خطأ أثناء إنشاء الملف", "error");
    } finally {
        downloadBtn.disabled = false;
        downloadBtn.innerHTML = originalBtnHTML;
    }
}
async function handleLogin() {
    const loginBtn = document.getElementById('login-btn');
    const originalBtnHTML = loginBtn.innerHTML;
    loginBtn.disabled = true;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الدخول...';
    try {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        showNotification("البريد الإلكتروني أو كلمة المرور غير صحيحة", "error");
    } finally {
        loginBtn.disabled = false;
        loginBtn.innerHTML = originalBtnHTML;
    }
}

function populateGovernorates() {
    const govSelect = document.getElementById('gouvernorat');
    if (!govSelect) return;
    govSelect.innerHTML = '<option value="" disabled selected>-- اختر الولاية --</option>';
    Object.keys(tunisiaData).sort().forEach(gov => {
        govSelect.add(new Option(gov, gov));
    });
}
function populateCities() {
    const govSelect = document.getElementById('gouvernorat');
    const citySelect = document.getElementById('ville');
    if (!govSelect || !citySelect) return;
    const selectedGov = govSelect.value;
    citySelect.innerHTML = '<option value="" disabled selected>-- اختر المعتمدية --</option>';
    if (selectedGov && tunisiaData[selectedGov]) {
        tunisiaData[selectedGov].sort().forEach(city => {
            citySelect.add(new Option(city, city));
        });
    }
}
function deletePhoto() {
    if (!confirm("هل أنت متأكد من حذف الصورة؟")) return;
    const photoPreview = document.getElementById('photo-preview');
    const deleteBtn = document.getElementById('delete-photo-btn');
    const cropBtn = document.getElementById('crop-btn');
    const fileInput = document.getElementById('photo-upload');
    photoPreview.src = '#';
    photoPreview.style.display = 'none';
    deleteBtn.style.display = 'none';
    cropBtn.style.display = 'none';
    fileInput.value = '';
    photoBase64 = null;
}

async function handleSignup() {
    const signupBtn = document.getElementById('signup-btn');
    const originalBtnHTML = signupBtn.innerHTML;
    signupBtn.disabled = true;
    signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الإنشاء...';
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // تعبئة البريد الإلكتروني في نموذج التقديم بعد إنشاء الحساب
        setTimeout(() => {
            const emailField = document.getElementById('email');
            if (emailField) {
                emailField.value = email;
            }
        }, 1000);
        showNotification("تم إنشاء الحساب بنجاح. يمكنك تسجيل الدخول الآن.");
        document.getElementById('signup-form').style.display = 'none';
        document.getElementById('login-form').style.display = 'block';
    } catch (error) {
        let message = "حدث خطأ أثناء إنشاء الحساب.";
        if (error.code === 'auth/email-already-in-use') {
            message = "هذا البريد الإلكتروني مسجل بالفعل.";
        } else if (error.code === 'auth/weak-password') {
            message = "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.";
        }
        showNotification(message, "error");
    } finally {
        signupBtn.disabled = false;
        signupBtn.innerHTML = originalBtnHTML;
    }
}

function displayUploadedFileLink(type, url, name) {
    const uploaderInput = document.getElementById(`${type}-uploadcare`);
    const widgetContainer = uploaderInput.nextElementSibling;
    const linkDisplay = document.getElementById(`${type}-link-display`);
    
    // إخفاء الأداة الأصلية
    if (widgetContainer) {
        widgetContainer.style.display = 'none';
    }
    
    // عرض الملف مع خيارات العرض والحذف
    linkDisplay.innerHTML = `
        <div class="detail-item">
            <strong>${name}</strong>
            <span>
                <a href="${url}" target="_blank" class="edit-button" style="margin-left: 10px;">عرض 👁️  </a>
                <button type="button" class="delete-file-btn" onclick="window.clearUploadedFile('${type}')">حذف</button>
            </span>
        </div>
    `;
}
window.clearUploadedFile = (type) => {
    const uploaderInput = document.getElementById(`${type}-uploadcare`);
    const widget = uploadcare.Widget(uploaderInput);
    const widgetContainer = uploaderInput.nextElementSibling;
    const linkDisplay = document.getElementById(`${type}-link-display`);
    
    widget.value(null); // Clear the widget's value
    linkDisplay.innerHTML = ''; // Clear our custom display
    if (widgetContainer) {
        widgetContainer.style.display = 'block'; // Show the widget again
    }
};
async function loadApplicationData(user) {
    populateGovernorates();
    populateSpecialties();
    const institutions = ["كلية العلوم القانونية والاقتصادية والتصرف بجندوبة", "مؤسسة أخرى"];
    const etabSelect = document.getElementById('diplome-etab');
    etabSelect.innerHTML = '<option value="">-- اختر المؤسسة --</option>';
    institutions.forEach(inst => etabSelect.add(new Option(inst, inst)));
    
    const docRef = doc(db, "applications", user.uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        updateUIWithData(docSnap.data(), user);
    } else {
        document.getElementById('dashboard-info').innerHTML = '<p>لم تقم بتعبئة طلبك بعد. الرجاء الضغط على "تعديل الطلب" للبدء.</p>';
        document.getElementById('download-pdf-btn').style.display = 'none';
        document.getElementById('edit-btn').click();
    }
}
function updateUIWithData(data, user) {
    document.getElementById('user-email-header').textContent = user.email;
    const dashboardInfo = document.getElementById('dashboard-info');
    let dashboardHtml = `<h3>مرحباً مجدداً، ${data['prenom-ar'] || ''} ${data['nom-ar'] || ''}</h3><p>هذه هي حالة طلبك الحالية:</p><div class="dashboard-grid">`;
    let status1 = data.choix1_status || 'En cours'; let statusClass1 = 'status-en-cours'; if (status1 === 'Accepté') statusClass1 = 'status-accepte'; if (status1 === 'Refusé') statusClass1 = 'status-refuse';
    dashboardHtml += `<div class="info-card"><h4>الاختيار الأول: ${data.choix1 || ''}</h4><p>الحالة: <span class="status ${statusClass1}">${status1}</span></p></div>`;
    let status2 = data.choix2_status || 'En cours'; let statusClass2 = 'status-en-cours'; if (status2 === 'Accepté') statusClass2 = 'status-accepte'; if (status2 === 'Refusé') statusClass2 = 'status-refuse';
    dashboardHtml += `<div class="info-card"><h4>الاختيار الثاني: ${data.choix2 || ''}</h4><p>الحالة: <span class="status ${statusClass2}">${status2}</span></p></div>`;
    dashboardHtml += `</div>`;
    dashboardInfo.innerHTML = dashboardHtml;
    const allFieldIds = ['nom-ar', 'prenom-ar', 'nom-fr', 'prenom-fr', 'cin', 'date-naissance', 'lieu-naissance', 'nationalite', 'adresse', 'gouvernorat', 'ville', 'code-postal', 'telephone', 'sexe', 'statut', 'bac-year', 'bac-section', 'bac-moyenne', 'bac-session', 'diplome-year', 'diplome-etab', 'diplome-nature', 'diplome-specialite', 'choix1', 'choix2', 'membre-club', 'stages-count', 'formations-count'];
    allFieldIds.forEach(id => {
        const element = document.getElementById(id);
        if (element && data[id] !== undefined) element.value = data[id];
    });
    if (data.photoBase64) {
        photoBase64 = data.photoBase64;
        document.getElementById('photo-preview').src = photoBase64;
        document.getElementById('photo-preview').style.display = 'block';
        document.getElementById('delete-photo-btn').style.display = 'inline-block';
        document.getElementById('crop-btn').style.display = 'none';
    } else {
        // Call UI reset part of deletePhoto without confirmation
        const photoPreview = document.getElementById('photo-preview');
        photoPreview.src = '#';
        photoPreview.style.display = 'none';
        document.getElementById('delete-photo-btn').style.display = 'none';
        document.getElementById('crop-btn').style.display = 'none';
        document.getElementById('photo-upload').value = '';
        photoBase64 = null;
    }
    if (data.gouvernorat) {
        document.getElementById('gouvernorat').value = data.gouvernorat;
        populateCities();
        if (data.ville) { document.getElementById('ville').value = data.ville; }
    }
    // --- LOGIC TO DISPLAY SAVED FILES IN UPLOADCARE ---
    if (data.diplomaFileUrl) {
        const diplomaWidget = uploadcare.Widget('#diploma-uploadcare');
        diplomaWidget.value(data.diplomaFileUrl);
        setTimeout(() => displayUploadedFileLink('diploma', data.diplomaFileUrl, 'ملف الشهادة'), 500);
    }
    if (data.gradesFileUrl) {
        const gradesWidget = uploadcare.Widget('#grades-uploadcare');
        gradesWidget.value(data.gradesFileUrl);
        setTimeout(() => displayUploadedFileLink('grades', data.gradesFileUrl, 'ملف بطاقات الأعداد'), 500);
    }
    if (data.bacFileUrl) {
        const bacWidget = uploadcare.Widget('#bac-uploadcare');
        bacWidget.value(data.bacFileUrl);
        setTimeout(() => displayUploadedFileLink('bac', data.bacFileUrl, 'شهادة البكالوريا'), 500);
    }
    if (data.cinFileUrl) {
        const cinWidget = uploadcare.Widget('#cin-uploadcare');
        cinWidget.value(data.cinFileUrl);
        setTimeout(() => displayUploadedFileLink('cin', data.cinFileUrl, 'بطاقة التعريف الوطنية'), 500);
    }
    
    document.getElementById('email').value = user.email;
    updateStudyYears(null, data.studyYears);
    updateMasterChoices();
    if(data.choix1) document.getElementById('choix1').value = data.choix1;
    if(data.choix2) document.getElementById('choix2').value = data.choix2;
    document.getElementById('download-pdf-btn').style.display = 'block';
    document.getElementById('dashboard').style.display = 'block';
    document.getElementById('application-form').style.display = 'none';
}
async function handleFormSubmit(e) {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;

    let studyYearsValid = true;
    const studyYearBoxes = document.querySelectorAll('.study-year-box');
    if (studyYearBoxes.length > 0) {
        studyYearBoxes.forEach(box => {
            box.querySelectorAll('input[required], select[required]').forEach(field => {
                if (!field.value) {
                    studyYearsValid = false;
                    field.style.border = '2px solid red';
                } else {
                    field.style.border = '1px solid #ccc';
                }
            });
        });
    }
    if (!studyYearsValid) {
        showNotification("الرجاء تعبئة كل الحقول الإجبارية في قسم المسار الجامعي.", "error");
        return;
    }

    const submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الحفظ...';
    
    try {
        const applicationData = {};
        const allFieldIds = ['nom-ar', 'prenom-ar', 'nom-fr', 'prenom-fr', 'cin', 'date-naissance', 'lieu-naissance', 'nationalite', 'adresse', 'gouvernorat', 'ville', 'code-postal', 'telephone', 'sexe', 'statut', 'bac-year', 'bac-section', 'bac-moyenne', 'bac-session', 'diplome-year', 'diplome-etab', 'diplome-nature', 'diplome-specialite', 'choix1', 'choix2', 'membre-club', 'stages-count', 'formations-count'];
        allFieldIds.forEach(id => {
            const element = document.getElementById(id);
            if(element) applicationData[id] = element.value;
        });
        
        applicationData.photoBase64 = photoBase64;
        applicationData.email = user.email;
        applicationData.studyYears = [];
        document.querySelectorAll('.study-year-box').forEach(box => {
            const yearData = {};
            box.querySelectorAll('[data-field]').forEach(field => {
                yearData[field.dataset.field] = field.value;
            });
            applicationData.studyYears.push(yearData);
        });

        // --- Get file URLs from Uploadcare widgets ---
        const diplomaWidget = uploadcare.Widget('#diploma-uploadcare');
        const gradesWidget = uploadcare.Widget('#grades-uploadcare');
        const bacWidget = uploadcare.Widget('#bac-uploadcare');
        const cinWidget = uploadcare.Widget('#cin-uploadcare');

        // استخراج الروابط النصية فقط
        const getUploadcareUrl = (widget) => {
            const value = widget.value();
            return value && typeof value === 'object' ? value.cdnUrl || '' : value || '';
        };

        applicationData.diplomaFileUrl = getUploadcareUrl(diplomaWidget);
        applicationData.gradesFileUrl = getUploadcareUrl(gradesWidget);
        applicationData.bacFileUrl = getUploadcareUrl(bacWidget);
        applicationData.cinFileUrl = getUploadcareUrl(cinWidget);

        // --- التحقق من وجود جميع الملفات ---
        if (!applicationData.diplomaFileUrl || !applicationData.gradesFileUrl || !applicationData.bacFileUrl || !applicationData.cinFileUrl) {
            showNotification("يرجى رفع كل الملفات المطلوبة (الشهادة، بطاقات الأعداد، شهادة البكالوريا، وبطاقة التعريف الوطنية).", "error");
            throw new Error("Required files are missing.");
        }

        const appDocRef = doc(db, "applications", user.uid);
        const docSnap = await getDoc(appDocRef);
        
        if (!docSnap.exists() || !docSnap.data().applicationNumber) {
            const counterRef = doc(db, "counters", "applicationCounter");
            await runTransaction(db, async (transaction) => {
                const counterDoc = await transaction.get(counterRef);
                let newNumber = 1;
                if (counterDoc.exists()) {
                    newNumber = counterDoc.data().lastNumber + 1;
                }
                transaction.set(counterRef, { lastNumber: newNumber });
                applicationData.applicationNumber = newNumber.toString().padStart(4, '0');
                applicationData.dateDeDepot = new Date().toLocaleDateString('fr-FR');
            });
        }
        
        await setDoc(appDocRef, applicationData, { merge: true });
        
        showNotification("تم حفظ الطلب بنجاح!");
        const finalData = (await getDoc(appDocRef)).data();
        updateUIWithData(finalData, user);
    } catch (error) {
        console.error("Error submitting form: ", error);
        if (error.message !== "Required files are missing.") {
            showNotification("حدث خطأ أثناء حفظ البيانات.", "error");
        }
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> إرسال / تحديث الطلب';
    }
}
function addStudyYear(data = {}, yearNumber = 1) {
    const container = document.getElementById('study-years-container');
    const newYearBox = document.createElement('div');
    newYearBox.className = 'study-year-box';
    
    // تحديد لون الخلفية حسب رقم السنة
    const colors = ['#f0f8ff', '#e6f7ff', '#fff0f5', '#f0fff0'];
    const bgColor = colors[(yearNumber - 1) % colors.length];
    
    let yearOptions = '';
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 10; i++) {
        const year = currentYear - i;
        const academicYear = `${year - 1}-${year}`;
        const isSelected = (data.year === academicYear) ? 'selected' : '';
        yearOptions += `<option value="${academicYear}" ${isSelected}>${academicYear}</option>`;
    }
    const institutions = [
        "كلية العلوم القانونية والاقتصادية والتصرف بجندوبة",
        "المعهد العالي للدراسات التطبيقية في الإنسانيات بالكاف",
        "المعهد العالي للموسيقى والمسرح بالكاف",
        "المعهد العالي للإعلامية بالكاف",
        "مؤسسة أخرى"
    ];
    let institutionOptions = '<option value="">-- اختر المؤسسة --</option>';
    institutions.forEach(inst => {
        const isSelected = (data.etablissement === inst) ? 'selected' : '';
        institutionOptions += `<option value="${inst}" ${isSelected}>${inst}</option>`;
    });
    newYearBox.innerHTML = `
        <div class="study-year-header" style="background-color: ${bgColor};"><h4>السنة الدراسية ${yearNumber}</h4><button type="button" class="remove-button"><i class="fas fa-trash-alt"></i></button></div>
        <div class="form-grid">
            <div class="form-group">
                <label><span class="required-star">*</span>السنة الجامعية</label>
                <select data-field="year" required>${yearOptions}</select>
            </div>
            <div class="form-group">
                <label><span class="required-star">*</span>المؤسسة</label>
                <select data-field="etablissement" required>${institutionOptions}</select>
            </div>
            <div class="form-group">
                <label><span class="required-star">*</span>الشعبة</label>
                <input type="text" data-field="filiere" value="${data.filiere || ''}" required>
            </div>
            <div class="form-group">
                <label><span class="required-star">*</span>المعدل</label>
                <input type="number" step="0.01" data-field="moyenne" value="${data.moyenne || ''}" required>
            </div>
            <div class="form-group">
                <label><span class="required-star">*</span>الرصيد</label>
                <input type="number" data-field="credit" value="${data.credit || ''}" required>
            </div>
            <div class="form-group">
                <label><span class="required-star">*</span>الدورة</label>
                <select data-field="session" required>
                    <option value="Principale" ${data.session === 'Principale' ? 'selected' : ''}>Principale</option>
                    <option value="Contrôle" ${data.session === 'Contrôle' ? 'selected' : ''}>Contrôle</option>
                </select>
            </div>
            <div class="form-group">
                <label><span class="required-star">*</span>عدد مرات الرسوب</label>
                <input type="number" data-field="redoublement" value="${data.redoublement || '0'}" required>
            </div>
        </div>`;
    
    newYearBox.querySelector('.remove-button').style.display = 'none';
    container.appendChild(newYearBox);
}
function updateStudyYears(event, savedYears = null) {
    const container = document.getElementById('study-years-container');
    container.innerHTML = ''; 
    
    const diplomaType = document.getElementById('diplome-nature').value;
    let yearsToAdd = 0;
    if (diplomaType.toLowerCase().includes('licence')) {
        yearsToAdd = 3;
    } else if (diplomaType.toLowerCase().includes('maîtrise')) {
        yearsToAdd = 4;
    }
    for (let i = 0; i < yearsToAdd; i++) {
        const yearData = savedYears && savedYears[i] ? savedYears[i] : {};
        addStudyYear(yearData, i + 1);
    }
}
function populateSpecialties() {
    const specialtySelect = document.getElementById('diplome-specialite');
    const currentValue = specialtySelect.value;
    specialtySelect.innerHTML = '<option value="" disabled>-- اختر التخصص --</option>';
    allSpecialties.sort().forEach(spec => {
        specialtySelect.add(new Option(spec, spec));
    });
    if (specialtySelect.querySelector(`option[value="${currentValue}"]`)) {
       specialtySelect.value = currentValue;
    }
}
function updateMasterChoices() {
    const specialty = document.getElementById('diplome-specialite').value;
    const choix1Select = document.getElementById('choix1');
    const choix2Select = document.getElementById('choix2');
    const currentChoice1 = choix1Select.value;
    const currentChoice2 = choix2Select.value;
    choix1Select.innerHTML = '<option value="">-- الاختيار الأول --</option>';
    choix2Select.innerHTML = '<option value="">-- الاختيار الثاني --</option>';
    let availableMasters = [];
    if (specialty && mastersBySpecialty[specialty]) {
        availableMasters = [...mastersBySpecialty[specialty]];
    }
    
    if (!availableMasters.includes(masterForAll)) {
        availableMasters.push(masterForAll);
    }
    const uniqueMasters = [...new Set(availableMasters)].sort();
    uniqueMasters.forEach(master => {
        choix1Select.add(new Option(master, master));
        choix2Select.add(new Option(master, master));
    });
    if (choix1Select.querySelector(`option[value="${currentChoice1}"]`)) {
        choix1Select.value = currentChoice1;
    }
    if (choix2Select.querySelector(`option[value="${currentChoice2}"]`)) {
        choix2Select.value = currentChoice2;
    }
}
function showNotification(message, type = 'success') {
    const container = document.getElementById('notification-container');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `<span>${message}</span><button class="close-btn">&times;</button>`;
    
    container.appendChild(notification);
    const removeNotif = () => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    };
    notification.querySelector('.close-btn').addEventListener('click', removeNotif);
    setTimeout(removeNotif, 5000);
}
async function generatePDF(data) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('p', 'pt', 'a4');
    // !!! تذكير هام !!!
    // الصق سلاسل Base64 الخاصة بالخطوط هنا من ملفك الأصلي
       
    // لا تقم بإزالة هذا السطر حتى لو كانت بيانات الخطوط فارغة
    if (amiriRegularBase64 && amiriBoldBase64) {
        doc.addFileToVFS('Amiri-Regular.ttf', amiriRegularBase64);
        doc.addFileToVFS('Amiri-Bold.ttf', amiriBoldBase64);
        doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
        doc.addFont('Amiri-Bold.ttf', 'Amiri', 'bold');
    }

    // =========================================================================
    // ## الخطوة 1: الصق بيانات Base64 الخاصة بصورك هنا ##
    // =========================================================================
    // استخدم موقع مثل www.base64-image.de لتحويل صورك

    // =========================================================================
    // ## الخطوة 2: أدخل الأبعاد الأصلية لصورك هنا (بالبكسل) ##
    // =========================================================================
    // مثال: إذا كانت أبعاد صورتك 1125x130 بكسل، أدخل الأرقام كما في المثال
    const originalHeaderWidth = 1134; // << أدخل هنا العرض الأصلي لصورة الرأس
    const originalHeaderHeight = 135; // << أدخل هنا الارتفاع الأصلي لصورة الرأس
    const originalFooterWidth = 1190; // << أدخل هنا العرض الأصلي لصورة التذييل
    const originalFooterHeight = 118;  // << أدخل هنا الارتفاع الأصلي لصورة التذييل

    const val = (value) => value || '';
    const page_width = doc.internal.pageSize.getWidth();
    const page_height = doc.internal.pageSize.getHeight();
    const margin = 40;
    
    // -- حساب الأبعاد الجديدة تلقائيًا مع الحفاظ على النسبة --
    const contentWidth = page_width - (2 * margin);
    const displayHeaderHeight = (originalHeaderHeight / originalHeaderWidth) * contentWidth;
    const displayFooterHeight = (originalFooterHeight / originalFooterWidth) * contentWidth;

    const drawHeader = () => {
        if (headerImageBase64 && !headerImageBase64.includes("الصق هنا")) {
            // سيتم الآن استخدام الأبعاد المحسوبة تلقائيًا
            doc.addImage(headerImageBase64, 'PNG', margin, 20, contentWidth, displayHeaderHeight);
        }
    };
    const drawFooter = () => {
        if (footerImageBase64 && !footerImageBase64.includes("الصق هنا")) {
            const footerY = page_height - displayFooterHeight - 15;
            doc.addImage(footerImageBase64, 'PNG', margin, footerY, contentWidth, displayFooterHeight);
        }
    };
    
    const contentStartY = 20 + displayHeaderHeight + 20; // نقطة بداية المحتوى = موضع الرأس + ارتفاعه + فراغ
    const addPageWithHeaderAndFooter = () => {
        doc.addPage();
        drawHeader();
        drawFooter();
        return contentStartY; 
    };
    
    // --- Page 1 ---
    drawHeader();
    let y = contentStartY; 
    
    // --- باقي الدالة ---
    // تم إصلاح كل مشاكل التنسيق في هذا الجزء بناءً على طلباتك السابقة
    const right_pos = page_width - margin;
    const center_pos = page_width / 2;
    doc.setFont('Helvetica', 'bold').setFontSize(14);
    doc.text(`Dossier de Candidature Mastère N° ${val(data.applicationNumber)}`, center_pos, y, { align: 'center' });
    y += 20;
    doc.setFont('Helvetica', 'normal').setFontSize(12);
    doc.text(`Année universitaire 2025-2026`, center_pos, y, { align: 'center' });
    y += 20;
    doc.setFontSize(9);
    doc.text(`Date de dépôt: ${val(data.dateDeDepot)}`, center_pos, y, {align: 'left'});
    y += 40;
    
    const studentImageBase64 = data.photoBase64 || ''; 
    const photo_size = 110;
    let info_y = y; 
    if (studentImageBase64) {
        try {
            const imageType = studentImageBase64.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
            doc.addImage(studentImageBase64, imageType, margin, info_y, photo_size, photo_size);
        } catch (e) { console.error("Error adding image:", e); }
    } else {
        doc.setFillColor(230, 230, 230);
        doc.rect(margin, info_y, photo_size, photo_size, 'F');
        doc.setFont('Helvetica', 'normal').setFontSize(10).text('Photo', margin + (photo_size / 2), info_y + (photo_size / 2), { align: 'center' });
    }
    const text_x_start = margin + photo_size + 15;
    const arabicFontSize = 11;
    const latinFontSize = 10;
    
    doc.setFont('Helvetica', 'bold').setFontSize(12);
    doc.text("Informations générales de l'étudiant", text_x_start, info_y);
    doc.line(text_x_start, info_y + 5, right_pos, info_y + 5);
    info_y += 25;
    const drawInfoField = (yPos, labelFr, valueFr, labelAr, valueAr) => {
        doc.setFont('Helvetica', 'bold').setFontSize(latinFontSize).text(labelFr, text_x_start, yPos);
        doc.setFont('Helvetica', 'normal').setFontSize(latinFontSize).text(String(valueFr), text_x_start + 100, yPos);
        const fullArabicText = `${labelAr}: ${valueAr}`; 
        if (amiriRegularBase64 && amiriBoldBase64) {
            doc.setFont('Amiri', 'normal').setFontSize(arabicFontSize).text(fullArabicText, right_pos, yPos, { align: 'right', lang: 'ar' });
        } else {
             doc.setFont('Helvetica', 'normal').setFontSize(arabicFontSize).text(fullArabicText, right_pos, yPos, { align: 'right', lang: 'ar' });
        }
    };
    drawInfoField(info_y, 'Nom:', val(data['nom-fr']), 'اللقب', val(data['nom-ar']));
    info_y += 20;
    drawInfoField(info_y, 'Prénom:', val(data['prenom-fr']), 'الإسم', val(data['prenom-ar']));
    info_y += 20;
    drawInfoField(info_y, 'Date de naissance:', val(data['date-naissance']), 'مكان الولادة', val(data['lieu-naissance']));
    info_y += 20;
    drawInfoField(info_y, 'CIN / Passeport:', val(data.cin), 'الجنسية', val(data.nationalite));
    info_y += 20;
    drawInfoField(info_y, 'Statut:', val(data.statut), 'الوضع الحالي', val(data.statut));
    
    y = Math.max(y + photo_size, info_y) + 20;
    doc.setFont('Helvetica', 'bold').setFontSize(12);
    doc.text("Coordonnées de l'étudiant", margin, y);
    doc.line(margin, y + 5, right_pos, y + 5);
    y += 25;
    doc.setFontSize(latinFontSize);
    doc.setFont('Helvetica', 'bold').text('Adresse complète:', margin, y);
    if (amiriRegularBase64 && amiriBoldBase64) {
      doc.setFont('Amiri', 'normal').setFontSize(arabicFontSize).text(val(data.adresse), right_pos, y, { align: 'right', lang: 'ar' });
    } else {
      doc.setFont('Helvetica', 'normal').setFontSize(arabicFontSize).text(val(data.adresse), right_pos, y, { align: 'right', lang: 'ar' });
    }
    // =========================================================
    // ## التعديل الثاني: إضافة الولاية والمدينة ##
    // =========================================================
        y += 20;
    doc.setFont('Helvetica', 'bold').text('Gouvernorat:', margin, y);
    doc.setFont('Amiri', 'normal').setFontSize(arabicFontSize).text(`الولاية: ${val(data.gouvernorat)}`, right_pos, y, { align: 'right', lang: 'ar' });
    y += 20;
    doc.setFont('Helvetica', 'bold').text('Ville / Délégation:', margin, y);
    doc.setFont('Amiri', 'normal').setFontSize(arabicFontSize).text(`المدينة: ${val(data.ville)}`, right_pos, y, { align: 'right', lang: 'ar' });
  
    
   
    y += 20;
    doc.setFont('Helvetica', 'bold').text('Téléphone:', margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data.telephone), margin + 140, y);
    y += 20;
    doc.setFont('Helvetica', 'bold').text('Email:', margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data.email), margin + 140, y);
    y += 20;
    doc.setFont('Helvetica', 'bold').text('Code postal:', margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data['code-postal']), margin + 140, y);
    y += 30;
  
   
    doc.setFont('Helvetica', 'bold').setFontSize(12);
    doc.text("Baccalauréat", margin, y);
    doc.line(margin, y + 5, right_pos, y + 5);
    y += 25;
    doc.setFontSize(latinFontSize);
    doc.setFont('Helvetica', 'bold').text('Année:', margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data['bac-year']), margin + 70, y);
    doc.setFont('Helvetica', 'bold').text('Section:', 250, y);
    if (amiriRegularBase64 && amiriBoldBase64) {
      doc.setFont('Amiri', 'normal').setFontSize(arabicFontSize).text(val(data['bac-section']), 320, y, {lang:'ar'});
    } else {
      doc.setFont('Helvetica', 'normal').setFontSize(arabicFontSize).text(val(data['bac-section']), 320, y, {lang:'ar'});
    }
    y += 20;
    doc.setFont('Helvetica', 'bold').text('Moyenne:', margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data['bac-moyenne']), margin + 70, y);
    doc.setFont('Helvetica', 'bold').text('Session:', 250, y);
    doc.setFont('Helvetica', 'normal').text(val(data['bac-session']), 320, y);
    drawFooter();
    y = addPageWithHeaderAndFooter();
    
    doc.setFont('Helvetica', 'bold').setFontSize(12);
    doc.text("Diplôme obtenu", margin, y);
    doc.line(margin, y + 5, right_pos, y + 5);
    y += 25;
    doc.setFontSize(latinFontSize);
    doc.setFont('Helvetica', 'bold').text("Année d'obtention:", margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data['diplome-year']), margin + 120, y);
    y += 20;
    doc.setFont('Helvetica', 'bold').text("Etablissement:", margin, y);
    if (amiriRegularBase64 && amiriBoldBase64) {
      doc.setFont('Amiri', 'normal').setFontSize(arabicFontSize).text(val(data['diplome-etab']), margin + 120, y, { lang: 'ar' });
    } else {
       doc.setFont('Helvetica', 'normal').setFontSize(arabicFontSize).text(val(data['diplome-etab']), margin + 120, y, { lang: 'ar' });
    }
    y += 20;
    doc.setFont('Helvetica', 'bold').text("Nature du diplôme:", margin, y);
    if (amiriRegularBase64 && amiriBoldBase64) {
        doc.setFont('Amiri', 'normal').setFontSize(arabicFontSize).text(val(data['diplome-nature']), margin + 120, y, { lang: 'ar' });
    } else {
        doc.setFont('Helvetica', 'normal').setFontSize(arabicFontSize).text(val(data['diplome-nature']), margin + 120, y, { lang: 'ar' });
    }
    y += 20;
    doc.setFont('Helvetica', 'bold').text("Spécialité:", margin, y);
    if (amiriRegularBase64 && amiriBoldBase64) {
      doc.setFont('Amiri', 'normal').setFontSize(arabicFontSize).text(val(data['diplome-specialite']), margin + 120, y, { lang: 'ar' });
    } else {
      doc.setFont('Helvetica', 'normal').setFontSize(arabicFontSize).text(val(data['diplome-specialite']), margin + 120, y, { lang: 'ar' });
    }
    
    y += 30;
    doc.setFont('Helvetica', 'bold').setFontSize(12);
    doc.text("Choix des mastères", margin, y);
    doc.line(margin, y + 5, right_pos, y + 5);
    y += 25;
    doc.setFontSize(latinFontSize);
    doc.setFont('Helvetica', 'bold').text(`Choix N°1:`, margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data.choix1), margin + 70, y);
    y += 20;
    doc.setFont('Helvetica', 'bold').text(`Choix N°2:`, margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data.choix2), margin + 70, y);
    
    y += 30;
    doc.setFont('Helvetica', 'bold').setFontSize(12);
    doc.text("Études supérieures", margin, y);
    doc.line(margin, y + 5, right_pos, y + 5);
    
    // إصلاح مشكلة جدول التعليم العالي
    const tableHeaders = [['Niveau', 'Année', 'Etablissement', 'Filière', 'Moyenne', 'Crédit', 'Redoubl.', 'Session']];
    const tableBody = (data.studyYears || []).map((year, index) => [
        index + 1, 
        val(year.year), 
        val(year.etablissement), 
        val(year.filiere),
        val(year.moyenne), 
        val(year.credit), 
        val(year.redoublement), 
        val(year.session)
    ]);
    
    doc.autoTable({
        startY: y + 10,
        head: tableHeaders,
        body: tableBody,
        theme: 'grid',
        styles: { font: 'Helvetica', fontSize: 8, cellPadding: 5 },
        headStyles: { fontStyle: 'bold', fillColor: [230, 230, 230], textColor: 0, halign: 'center' },
        columnStyles: {
            0: { halign: 'center' }, 
            1: { halign: 'center' },
            2: { font: amiriRegularBase64 ? 'Amiri' : 'Helvetica', halign: 'center', fontSize: 10 }, 
            3: { font: amiriRegularBase64 ? 'Amiri' : 'Helvetica', halign: 'center', fontSize: 10 }, 
            4: { halign: 'center' }, 
            5: { halign: 'center' }, 
            6: { halign: 'center' }, 
            7: { halign: 'center' },
        },
        didDrawPage: (data) => {
            if (data.pageNumber > 1) {
                drawHeader();
                drawFooter();
            }
        },
        margin: { top: contentStartY, bottom: displayFooterHeight + 20, left: margin, right: margin }
    });
    
    y = doc.lastAutoTable.finalY + 20;
    if (y > page_height - (displayFooterHeight + 150)) { 
        y = addPageWithHeaderAndFooter();
    }
    doc.setFont('Helvetica', 'bold').setFontSize(12);
    doc.text("Questions", margin, y);
    doc.line(margin, y + 5, right_pos, y + 5);
    y += 25;
    doc.setFontSize(latinFontSize);
    doc.setFont('Helvetica', 'normal').text(`Êtes-vous membre d'un club? ${val(data['membre-club'])}`, margin, y);
    y += 20;
    doc.setFont('Helvetica', 'normal').text(`Quel est le nombre de stages facultatifs effectués ? ${val(data['stages-count'])}`, margin, y);
    y += 20;
    doc.setFont('Helvetica', 'normal').text(`Quel est le nombre de formations suivies ? ${val(data['formations-count'])}`, margin, y);
    y = addPageWithHeaderAndFooter();
    
    doc.setFont('Helvetica', 'bold').setFontSize(12);
    doc.text("Signature", margin, y);
    doc.line(margin, y + 5, right_pos, y + 5);
    y += 25;
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'normal');
    let declaration = "Je certifie l'exactitude de toutes les informations contenues dans mon dossier de candidature. Je certifie que toutes les données ci-dessus mentionnées sont correctes et j'assume ma pleine responsabilité concernant toute erreur qui s'est infiltrée.\n\nNB: Toute faute dans la saisie des données entraine systématiquement l'élimination du dossier de candidature.";
    let splitText = doc.splitTextToSize(declaration, page_width - (margin*2));
    doc.text(splitText, margin, y);
    y += 100;
    doc.text("A: ...................................", margin, y);
    doc.text("Le: ...................................", margin + 250, y);
    y += 40;
    if (amiriRegularBase64 && amiriBoldBase64) {
      doc.setFont('Amiri', 'bold').setFontSize(arabicFontSize);
    } else {
      doc.setFont('Helvetica', 'bold').setFontSize(arabicFontSize);
    }
    doc.text("Signature du candidat", right_pos, y, {align: 'right', lang: 'ar'});
    y += 60;
    doc.setLineWidth(1.5).line(margin, y, right_pos, y);
    y += 20;
    doc.setFont('Helvetica', 'bold').setFontSize(12);
    doc.text("Décision de la commission du mastère (Réservé à l'administration)", page_width / 2, y, {align: 'center'});
    y += 25;
    const decisionData = {
        choix1_status: data.choix1_status || 'En instance', 
        choix2_status: data.choix2_status || 'En instance',
        note: data.note || '..... / 20'
    };
    
    doc.setFontSize(11);
    doc.setFont('Helvetica', 'bold').text("Choix N°1:", margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data.choix1), margin + 70, y);
    y += 20;
    const drawCheckbox = (x, y, text, status, value) => {
        doc.setFont('Helvetica', 'normal');
        doc.rect(x, y, 15, 15);
        if(status === value) doc.text('X', x + 4, y + 11);
        doc.text(text, x + 20, y + 11);
    };
    
    drawCheckbox(margin, y, 'Accepté', decisionData.choix1_status, 'Accepté');
    drawCheckbox(margin + 150, y, 'Refusé', decisionData.choix1_status, 'Refusé');
    drawCheckbox(margin + 300, y, 'En instance', decisionData.choix1_status, 'En instance');
    y += 40;
    doc.setFont('Helvetica', 'bold').text("Choix N°2:", margin, y);
    doc.setFont('Helvetica', 'normal').text(val(data.choix2), margin + 70, y);
    y += 20;
    drawCheckbox(margin, y, 'Accepté', decisionData.choix2_status, 'Accepté');
    drawCheckbox(margin + 150, y, 'Refusé', decisionData.choix2_status, 'Refusé');
    drawCheckbox(margin + 300, y, 'En instance', decisionData.choix2_status, 'En instance');
    y += 60;
    doc.setFont('Helvetica', 'bold').text("Note:", margin, y);
    doc.setFont('Helvetica', 'normal').text(val(decisionData.note), margin + 40, y);
    
    y += 60;
    doc.setFont('Helvetica', 'bold').text("Membres du jury:", margin, y);
    y += 30;
    doc.text("Signature 1: .........................", margin, y);
    y += 30;
    doc.text("Signature 2: .........................", margin, y);
    drawFooter();
    
    doc.save(`Candidature-${val(data['nom-fr'])}.pdf`);
}