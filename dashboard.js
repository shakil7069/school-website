import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// ==============================
// FIREBASE CONFIG
// ==============================

const firebaseConfig = {
    apiKey: "AIzaSyA2wlnF8xt0mg9xu0-5-MK3tFWNrnSnZ6s",
    authDomain: "islampur-high-school.firebaseapp.com",
    projectId: "islampur-high-school",
    storageBucket: "islampur-high-school.firebasestorage.app",
    messagingSenderId: "297154458391",
    appId: "1:297154458391:web:e61260601c332647f3bd52",
    measurementId: "G-0JN0NZ0LEG"
};


// Firebase চালু
const app = initializeApp(firebaseConfig);

// Firestore চালু
const db = getFirestore(app);

// notices collection
const noticesRef = collection(db, "notices");


// ==============================
// LOGIN CHECK
// ==============================

const isLoggedIn = sessionStorage.getItem("adminLoggedIn");

if (isLoggedIn !== "true") {
    window.location.href = "login.html";
}


// ==============================
// ADMIN INFORMATION
// ==============================

const userName = document.getElementById("userName");
const userRole = document.getElementById("userRole");
const userEmail = document.getElementById("userEmail");
const statusMessage = document.getElementById("statusMessage");

if (userName) {
    userName.textContent = "অ্যাডমিন";
}

if (userRole) {
    userRole.textContent = "ভূমিকা: প্রধান অ্যাডমিন";
}

if (userEmail) {
    userEmail.textContent = "User ID: admin";
}


// ==============================
// LOGOUT
// ==============================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", function (e) {

        e.preventDefault();

        sessionStorage.removeItem("adminLoggedIn");

        window.location.href = "login.html";

    });

}


// ==============================
// NOTICE ELEMENTS
// ==============================

const noticeForm = document.getElementById("noticeForm");
const noticeTitle = document.getElementById("noticeTitle");
const noticeDescription = document.getElementById("noticeDescription");
const noticeList = document.getElementById("noticeList");


// ==============================
// HTML SECURITY
// ==============================

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// ==============================
// SHOW NOTICES
// ==============================

function displayNotices(snapshot) {

    if (!noticeList) {
        return;
    }

    noticeList.innerHTML = "";


    if (snapshot.empty) {

        noticeList.innerHTML = `
            <div class="notice">
                <p>এখনো কোনো নোটিশ প্রকাশ করা হয়নি।</p>
            </div>
        `;

        return;
    }


    const notices = [];


    snapshot.forEach(function (item) {

        const data = item.data();

        notices.push({
            id: item.id,
            title: data.title || "",
            description: data.description || "",
            date: data.date || "",
            createdAt: data.createdAt || null
        });

    });


    // নতুন নোটিশ আগে
    notices.sort(function (a, b) {

        let timeA = 0;
        let timeB = 0;

        if (a.createdAt) {
            timeA = a.createdAt.toMillis();
        }

        if (b.createdAt) {
            timeB = b.createdAt.toMillis();
        }

        return timeB - timeA;

    });


    notices.forEach(function (notice) {

        const noticeBox =
            document.createElement("div");

        noticeBox.className = "notice";


        noticeBox.innerHTML = `
            <h3>
                📢 ${escapeHTML(notice.title)}
            </h3>

            <p>
                ${escapeHTML(notice.description)}
            </p>

            <small>
                প্রকাশের তারিখ: ${escapeHTML(notice.date)}
            </small>

            <br><br>

            <button
                type="button"
                class="delete-notice"
                data-id="${notice.id}">
                🗑️ নোটিশ মুছুন
            </button>
        `;


        noticeList.appendChild(noticeBox);

    });


    // DELETE BUTTON

    const deleteButtons =
        document.querySelectorAll(".delete-notice");


    deleteButtons.forEach(function (button) {

        button.addEventListener("click", async function () {

            const noticeId =
                button.getAttribute("data-id");


            const confirmDelete =
                confirm("আপনি কি এই নোটিশটি মুছে ফেলতে চান?");


            if (!confirmDelete) {
                return;
            }


            try {

                await deleteDoc(
                    doc(db, "notices", noticeId)
                );


                if (statusMessage) {

                    statusMessage.textContent =
                        "✅ নোটিশ সফলভাবে মুছে ফেলা হয়েছে।";

                }


            } catch (error) {

                console.error(error);

                alert(
                    "নোটিশ মুছতে সমস্যা হয়েছে।"
                );

                if (statusMessage) {

                    statusMessage.textContent =
                        "❌ নোটিশ মুছতে সমস্যা হয়েছে।";

                }

            }

        });

    });

}


// ==============================
// FIREBASE NOTICE LISTENER
// ==============================

onSnapshot(

    noticesRef,

    function (snapshot) {

        displayNotices(snapshot);

    },

    function (error) {

        console.error(
            "Firebase Error:",
            error
        );


        if (statusMessage) {

            statusMessage.textContent =
                "❌ Firebase থেকে নোটিশ লোড করা যাচ্ছে না।";

        }

    }

);


// ==============================
// ADD NOTICE
// ==============================

if (noticeForm) {

    noticeForm.addEventListener(
        "submit",
        async function (e) {

            e.preventDefault();


            const title =
                noticeTitle.value.trim();

            const description =
                noticeDescription.value.trim();


            if (!title || !description) {

                alert(
                    "নোটিশের শিরোনাম এবং বিস্তারিত লিখুন।"
                );

                return;
            }


            const now = new Date();


            const date =
                now.toLocaleDateString(
                    "bn-BD",
                    {
                        year: "numeric",
                        month: "long",
                        day: "numeric"
                    }
                );


            try {

                // Firebase-এ নোটিশ সংরক্ষণ

                await addDoc(
                    noticesRef,
                    {
                        title: title,
                        description: description,
                        date: date,
                        createdAt: serverTimestamp()
                    }
                );


                // Form পরিষ্কার

                noticeForm.reset();


                if (statusMessage) {

                    statusMessage.textContent =
                        "✅ নোটিশ সফলভাবে প্রকাশ করা হয়েছে।";

                }


            } catch (error) {

                console.error(
                    "Notice Add Error:",
                    error
                );


                if (statusMessage) {

                    statusMessage.textContent =
                        "❌ নোটিশ প্রকাশ করা যায়নি।";

                }


                alert(
                    "নোটিশ প্রকাশ করতে সমস্যা হয়েছে। Firebase Firestore Rules পরীক্ষা করুন।"
                );

            }

        }
    );

}
