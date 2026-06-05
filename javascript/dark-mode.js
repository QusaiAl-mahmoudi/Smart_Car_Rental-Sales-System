        function toggleSystemTheme() {
            const checkbox = document.getElementById("theme-toggle");
            if (checkbox.checked) {
                document.documentElement.setAttribute("data-theme", "dark");
                localStorage.setItem("theme", "dark");
            } else {
                document.documentElement.setAttribute("data-theme", "light");
                localStorage.setItem("theme", "light");
            }
        }

        // مزامنة حالة زر التشغيل مع المظهر الحالي المحفوظ عند فتح الصفحة
        document.addEventListener("DOMContentLoaded", () => {
            const savedTheme = localStorage.getItem("theme") || "dark";
            document.getElementById("theme-toggle").checked = (savedTheme === "dark");
        });

    function temporaryLogout() {
            localStorage.removeItem('activeUser');
            alert("تم تسجيل الخروج بنجاح. سيتم توجيهك لصفحة الدخول.");
            window.location.href = "login.html";
        }

        // 2️⃣ حذف الحساب الحالي نهائياً من مصفوفة التخزين المحلي
        function permanentDeleteAccount() {
            const activeUser = JSON.parse(localStorage.getItem('activeUser'));
            
            if (!activeUser) {
                alert("لا يوجد مستخدم نشط حالياً.");
                window.location.href = "login.html";
                return;
            }

            // تأكيد مزدوج لحماية البيانات من النقرات العشوائية
            const confirmFirst = confirm("تنبيه أمني: هل أنت متأكد من رغبتك في مسح حسابك نهائياً من هذا الجهاز؟");
            if (confirmFirst) {
                const confirmSecond = confirm("تحذير أخير: لن تتمكن من الدخول بهذا الحساب مرة أخرى. هل تود الاستمرار؟");
                if (confirmSecond) {
                    let allUsers = JSON.parse(localStorage.getItem('system_users')) || [];
                    
                    // إزالة المستخدم الحالي فقط من القائمة بالاعتماد على الـ Email
                    allUsers = allUsers.filter(user => user.email !== activeUser.email);
                    
                    // حفظ التعديلات وإخلاء الجلسة
                    localStorage.setItem('system_users', JSON.stringify(allUsers));
                    localStorage.removeItem('activeUser');
                    
                    alert("تم مسح بيانات حسابك بنجاح.");
                    window.location.href = "login.html";
                }
            }
        }