 // --- 1. إدارة البيانات في LocalStorage ---
const STORAGE_KEY = "system_employees";

// دالة لجلب الموظفين (إذا كانت فارغة، نضع الموظفين الافتراضيين كعينة أولية)
function getEmployees() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
        const defaultEmployees = [
            { id: 1, name: "قصي ادم المحمودي", role: "مدير مبيعات", department: "المبيعات والتأجير", phone: "781319875" },
            { id: 2, name: "اسامة مطهر زيد", role: "مهندس صيانة محركات", department: "الصيانة والدعم الفني", phone: "" },
            { id: 3, name: "محمد خالد المشولي", role: "مسؤولة خدمة عملاء", department: "الاستقبال والخدمات", phone: "" }
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultEmployees));
        return defaultEmployees;
    }
    return JSON.stringify(data).startsWith('[') || JSON.stringify(data).startsWith('"') ? JSON.parse(data) : [];
}

// دالة حفظ الموظفين
function saveEmployees(employees) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
}

// --- 2. التحقق من تحميل الصفحة لتطبيق التنسيق والبيانات ---
document.addEventListener("DOMContentLoaded", () => {
    // تطبيق الثيم المحفوظ
    const savedTheme = localStorage.getItem("theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);

    // إذا كنا في صفحة الجدول، نقوم برسمه فوراً
    if (document.getElementById("employees-table-body")) {
        renderEmployeesTable();
    }

    // إذا كنا في صفحة التعديل، نقوم بجلب بيانات الموظف المختار ونثرها في الحقول
    if (document.getElementById("edit-employee-form")) {
        loadEmployeeToEdit();
    }
});

// --- 3. دالة بناء ورسم الجدول ديناميكياً (صفحة عرض الموظفين) ---
function renderEmployeesTable() {
    const employees = getEmployees();
    const tableBody = document.getElementById("employees-table-body");
    tableBody.innerHTML = ""; // تصفية الجدول أولاً

    if(employees.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:30px;">لا يوجد موظفين في النظام حالياً.</td></tr>`;
        return;
    }

    employees.forEach(emp => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${emp.id}</td>
            <td>${emp.name}</td>
            <td>${emp.role}</td>
            <td>${emp.department}</td>
            <td>${emp.phone}</td>
            <td>
                <button class="action-btn btn-edit" onclick="location.href='editemp.html?id=${emp.id}'">تعديل</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    // تحديث عدادات الإحصائيات في الأعلى ديناميكياً
    if(document.getElementById("total-emp")) {
        document.getElementById("total-emp").innerText = employees.length;
        document.getElementById("sales-count").innerText = employees.filter(e => e.department === "المبيعات والتأجير").length;
        document.getElementById("maint-count").innerText = employees.filter(e => e.department === "الصيانة والدعم الفني").length;
        document.getElementById("admin-count").innerText = employees.filter(e => e.department === "الادارة العامة").length;
    }
}

// --- 4. دالة إضافة موظف جديد ---
function addEmployee(event) {
    event.preventDefault(); // منع إعادة تحميل الصفحة الافتراضي
    
    const employees = getEmployees();
    const newId = employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 101; // توليد ID تلقائي ذكي

    const newEmp = {
        id: newId,
        name: document.getElementById("emp-name").value,
        role: document.getElementById("emp-role").value,
        department: document.getElementById("emp-dept").options[document.getElementById("emp-dept").selectedIndex].text,
        phone: document.getElementById("emp-phone").value
    };

    employees.push(newEmp);
    saveEmployees(employees);
    
    alert("تم إضافة الموظف بنجاح لنظام!");
    window.location.href = "employees.html"; // العودة التلقائية للجدول لرؤية السطر الجديد
}

// --- 5. دالة تجهيز بيانات الموظف في فورم التعديل ---
let currentEditingId = null;
function loadEmployeeToEdit() {
    const urlParams = new URLSearchParams(window.location.search);
    const empId = parseInt(urlParams.get('id'));
    if (!empId) return;

    const employees = getEmployees();
    const emp = employees.find(e => e.id === empId);

    if (emp) {
        currentEditingId = empId;
        document.getElementById("emp-name").value = emp.name;
        document.getElementById("emp-role").value = emp.role;
        document.getElementById("emp-phone").value = emp.phone;
        document.getElementById("emp-dept").value = emp.department; 
        
    }
}

// دالة حفظ التعديلات
function updateEmployee(event) {
    event.preventDefault();
    const employees = getEmployees();
    const index = employees.findIndex(e => e.id === currentEditingId);

    if (index !== -1) {
        employees[index].name = document.getElementById("emp-name").value;
        employees[index].role = document.getElementById("emp-role").value;
        employees[index].department = document.getElementById("emp-dept").options[document.getElementById("emp-dept").selectedIndex].text;
        employees[index].phone = document.getElementById("emp-phone").value;

        saveEmployees(employees);
        alert("تم تحديث بيانات الموظف بنجاح!");
        window.location.href = "employees.html";
    }
}

// --- 6. منطق الحذف الاحترافي عبر الأيدي (ID) ---
let idToDelete = null;
function showDeleteModal(id, name) {
    idToDelete = id;
     document.getElementById('deleteModal').style.display = 'flex';
}
function closeDeleteModal() {
    document.getElementById('deleteModal').style.display = 'none';
}
function confirmDelete() {
    if (idToDelete) {
        let employees = getEmployees();
        employees = employees.filter(e => e.id !== idToDelete); // حذف الموظف الذي يطابق الـ ID
        saveEmployees(employees);
        
        closeDeleteModal();
        renderEmployeesTable(); // إعادة بناء الجدول فوراً بشكل حيوي أمام عيني المستخدم!
    }
}

// --- دالة الحذف السريع عبر إدخال الرقم التسلسلي المباشر ---
function deleteEmployeeByIdInput() {
    const idInput = document.getElementById("delete-by-id-input");
    const empId = parseInt(idInput.value);

    // 1. التحقق من أن المستخدم أدخل رقماً
    if (!empId) {
        alert("رجاءً، أدخل الرقم التسلسلي للموظف أولاً!");
        return;
    }

    let employees = getEmployees();
    
    // 2. التحقق من وجود الموظف في المصفوفة
    const employeeExists = employees.some(e => e.id === empId);

    if (!employeeExists) {
        alert(`عذراً، لا يوجد موظف في النظام يحمل الرقم التسلسلي: ${empId}`);
        return;
    }

    // 3. تأكيد الحذف من المستخدم لضمان الأمان الفني
    if (confirm(`هل أنت متأكد من حذف الموظف رقم ${empId} نهائياً؟`)) {
        // فلتَرة المصفوفة وإقصاء العنصر المطلوب
        employees = employees.filter(e => e.id !== empId);
        saveEmployees(employees);
        
        // تصفية الحقل وإعادة بناء الجدول ديناميكياً
        idInput.value = "";
        renderEmployeesTable();
        
        alert("تم حذف الموظف وتحديث جدول البيانات بنجاح!");
    }
}
// دالة تُستدعى عند الضغط على زر التعديل في جدول الموظفين

//------------—----------
 //cards
//-----------------------
//// --- 1. إدارة بيانات السيارات في LocalStorage ---
const CARS_STORAGE_KEY = "system_cars";
// جلب السيارات المخزنة أو تعيين افتراضية (تمت إضافة حقل quantity لمنع الـ undefined)
function getCars() {
    const data = localStorage.getItem(CARS_STORAGE_KEY);
    if (!data) {
        const defaultCars = [
            { id: 1, title: "شيفورليه كورفيت C8", model: "2023", type: "رياضي", price: "85,000", status: "available", quantity: 5, img: "/Images/car1.jpeg" },
            { id: 2, title: "مرسيدس بنز E-Class", model: "2024", type: "سيدان فاخر", price: "72,000", status: "rented", quantity: 2, img: "/Images/car2.jpeg" },
            { id: 3, title: "بي إم دبليو M4 كوبيه", model: "2022", type: "كوبيه رياضي", price: "68,000", status: "maintenance", quantity: 1, img: "/Images/car2.jpeg" }
        ];
        localStorage.setItem(CARS_STORAGE_KEY, JSON.stringify(defaultCars));
        return defaultCars;
    }
    // تحسين القراءة لتجنب أي نصوص تالفة
    try {
        return JSON.parse(data);
    } catch(e) {
        return [];
    }
}

// حفظ مصفوفة السيارات
function saveCars(cars) {
    localStorage.setItem(CARS_STORAGE_KEY, JSON.stringify(cars));
}

// التحقق المشترك عند تحميل الصفحات
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("cars-fleet-grid")) {
        renderCarsFleet();
    }
    if (document.getElementById("sale-car-select")) {
        populateCarSelect(); // تعبئة قائمة السيارات في صفحة عقد البيع
    }
});

// --- 2. دالة بناء ورسم كروت السيارات ديناميكياً مع العداد المصلح ---
function renderCarsFleet() {
    const cars = getCars();
    const carsGrid = document.getElementById("cars-fleet-grid");
    if (!carsGrid) return;
    carsGrid.innerHTML = ""; 

    cars.forEach(car => {
        let statusText = "متاحة للبيع/التأجير";
        let statusClass = "status-available";

        // تأمين قراءة الكمية؛ إن لم تكن موجودة تُعتبر 1 تلقائياً بدلاً من undefined
        const currentQty = car.quantity !== undefined ? parseInt(car.quantity) : 1;

        if (currentQty <= 0) {
            statusText = "نفدت الكمية ❌";
            statusClass = "status-rented";
        } else if (car.status === "rented") {
            statusText = "مؤجرة حالياً";
            statusClass = "status-rented";
        } else if (car.status === "maintenance") {
            statusText = "تحت الصيانة";
            statusClass = "status-maintenance";
        }

        const carCard = document.createElement("div");
        carCard.className = "car-card";
        carCard.innerHTML = `
            <div class="car-image-wrapper">
                <img src="${car.img}" alt="${car.title}">
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="car-details">
                <div class="car-title">${car.title}</div>
                <div class="car-meta">
                    <span>الموديل: ${car.model}</span>
                    <span>النوع: ${car.type}</span>
                </div>
                <div style="font-size: 0.9rem; font-weight: 600; margin: 8px 0; color: var(--text-color);">
                    📦 المتوفر بالمخزن: <span style="color: var(--accent-color); font-size: 1.05rem;">${currentQty}</span> سيارات
                </div>
                <div class="car-price-section">
                    <span class="car-price">$${car.price}</span>
                    <button class="action-btn btn-delete" style="background-color: #ef4444; margin: 0;" onclick="deleteCar(${car.id})">حذف 🗑️</button>
                </div>
            </div>
        `;
        carsGrid.appendChild(carCard);
    });
}

// --- 3. دالة إضافة سيارة جديدة تشمل الكمية ---
function addCar(event) {
    event.preventDefault();

    const cars = getCars();
    const newId = cars.length > 0 ? Math.max(...cars.map(c => c.id)) + 1 : 1;

    let carImg = document.getElementById("car-img").value.trim();
    if (!carImg) {
        carImg = "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=500&auto=format&fit=crop";
    }

    let priceInput = document.getElementById("car-price").value;
    let formattedPrice = parseFloat(priceInput).toLocaleString('en-US');
    
    // قراءة الكمية من الحقل، وإذا لم تكن موجودة في HTML تُحسب 1 افتراضياً
    const qtyInput = document.getElementById("car-quantity");
    const carQty = qtyInput ? parseInt(qtyInput.value) : 1;

    const newCar = {
        id: newId,
        title: document.getElementById("car-title").value,
        model: document.getElementById("car-model").value,
        type: document.getElementById("car-type").value,
        price: formattedPrice,
        status: document.getElementById("car-status").value,
        quantity: carQty, 
        img: carImg
    };

    cars.push(newCar);
    saveCars(cars);

    alert("تم إضافة السيارة بنجاح إلى أسطول المركبات! 🏎️");
    window.location.href = "cars-fleet.html"; 
}

// --- 4. دالة حذف السيارة عبر الأيدي ---
function deleteCar(id) {
    if (confirm("هل أنت متأكد من رغبتك في إقصاء هذه المركبة من الأسطول؟")) {
        let cars = getCars();
        cars = cars.filter(c => c.id !== id);
        saveCars(cars);
        renderCarsFleet(); 
    }
}

// ==========================================================================
// 📜 5. منطق واجهة عقد البيعات (Sales Contract Logic)
// ==========================================================================

// تعبئة قائمة الخيارات بالسيارات المتاحة في المخزن
function populateCarSelect() {
    const cars = getCars();
    const select = document.getElementById("sale-car-select");
    select.innerHTML = '<option value="">اختر السيارة المراد بيعها...</option>';

    // إظهار السيارات المتاحة والتي كميتها أكبر من صفر فقط
    const availableCars = cars.filter(c => (c.quantity === undefined || c.quantity > 0));

    availableCars.forEach(car => {
        const option = document.createElement("option");
        option.value = car.id;
        option.innerText = `${car.title} (${car.model}) - السعر: $${car.price}`;
        select.appendChild(option);
    });
}

// معالجة وإتمام عقد البيع وخصم الكمية
function processSalesContract(event) {
    event.preventDefault();

    const carSelect = document.getElementById("sale-car-select");
    const carId = parseInt(carSelect.value);

    if (!carId) {
        alert("الرجاء اختيار السيارة من القائمة!");
        return;
    }

    let cars = getCars();
    const carIndex = cars.findIndex(c => c.id === carId);

    if (carIndex !== -1) {
        // تأمين قراءة الكمية الحالية
        if (cars[carIndex].quantity === undefined) {
            cars[carIndex].quantity = 1;
        }

        // خصم سيارة واحدة من المخزون
        cars[carIndex].quantity -= 1;

        // إذا أصبحت الكمية صفر، نقوم بتحويل حالتها تلقائياً
        if (cars[carIndex].quantity <= 0) {
            cars[carIndex].status = "sold"; 
        }

        saveCars(cars); // حفظ التحديثات في المخزن المحلي

        alert(`🎉 تم اعتماد عقد البيع بنجاح! تم خصم سيارة واحدة من طراز (${cars[carIndex].title}).`);
        window.location.href = "cars-fleet.html"; // التوجه للأسطول لرؤية النقصان الفوري
    }
}


//--------------------
//maintenance
//-------------------

// --- دالة فلترة وعرض السيارات قيد الصيانة فقط ---
function renderMaintenanceTable() {
    const cars = getCars(); // جلب كل السيارات من الـ LocalStorage
    const tableBody = document.getElementById("maintenance-table-body");
    
    // فلترة السيارات التي حالتها تساوي 'maintenance' فقط
    const maintenanceCars = cars.filter(car => car.status === "maintenance");
    
    // تحديث العداد الفوقي ديناميكياً
    if (document.getElementById("maint-total-count")) {
        document.getElementById("maint-total-count").innerText = maintenanceCars.length;
    }

    tableBody.innerHTML = ""; // تصفية الجدول

    // في حال عدم وجود أي سيارة بالورشة حالياً
    if (maintenanceCars.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px; font-weight:bold;">✅ أسطول السيارات سليم بالكامل! لا توجد مركبات تحت الصيانة حالياً.</td></tr>`;
        return;
    }

    // بناء الأسطر ديناميكياً للسيارات الموجودة بالورشة
    maintenanceCars.forEach(car => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>#CAR-0${car.id}</td>
            <td style="font-weight: 600; color: var(--accent-color);">${car.title} (${car.model})</td>
            <td>${car.type}</td>
            <td><span class="maintenance-badge">⚙️ فحص وتغيير قطع</span></td>
            <td>
                <button class="action-btn btn-edit" style="background-color: #10b981;" onclick="releaseFromMaintenance(${car.id})">إكمال الصيانة وإتاحتها ✅</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// دالة ذكية لإخراج السيارة من الصيانة وإعادتها متاحة في الأسطول بضغطة زر
function releaseFromMaintenance(id) {
    let cars = getCars();
    const index = cars.findIndex(c => c.id === id);
    
    if (index !== -1) {
        cars[index].status = "available"; // تحويل الحالة إلى متاحة للبيع والتأجير
        saveCars(cars);
        
        alert(`تم الانتهاء من صيانة المركبة بنجاح وإعادتها لأسطول العرض الجاهز! 🚀`);
        renderMaintenanceTable(); // إعادة تحميل الجدول فوراً
    }
}

// تعديل كود الـ DOMContentLoaded الرئيسي ليتعرف على صفحة الصيانة عند فتحها
const existingListener = document.onreadystatechange;
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("maintenance-table-body")) {
        renderMaintenanceTable();
    }
});


// ==========================================================================
// 🔑 6. منطق واجهة عقود التأجير (Rent Contract Logic)
// ==========================================================================

// تعبئة قائمة السيارات المتاحة للتأجير فقط (التي كميتها > 0 وليست مؤجرة أو تحت الصيانة)
// تعبئة قائمة السيارات المتاحة للتأجير الفعلي فقط (المتاحة وبالمخزن)
function populateRentCarSelect() {
    const cars = getCars();
    const select = document.getElementById("rent-car-select");
    if (!select) return;
    
    // تصفية السيارات: يجب أن تكون الحالة available والكمية أكبر من 0
    const availableForRent = cars.filter(car => {
        const currentQty = car.quantity !== undefined ? parseInt(car.quantity) : 1;
        return car.status === "available" && currentQty > 0;
    });

    // إذا لم تكن هناك أي سيارة متاحة للتأجير في المخزن
    if (availableForRent.length === 0) {
        select.innerHTML = '<option value="">❌ لا توجد سيارات متاحة للتأجير حالياً...</option>';
        return;
    }

    // تعبئة القائمة بالسيارات المطابقة للشرط فقط
    select.innerHTML = '<option value="">اختر السيارة المراد تأجيرها...</option>';
    availableForRent.forEach(car => {
        const currentQty = car.quantity !== undefined ? parseInt(car.quantity) : 1;
        const option = document.createElement("option");
        option.value = car.id;
        option.innerText = `${car.title} (${car.model}) - المتوفر: ${currentQty} حبات`;
        select.appendChild(option);
    });
}

// دالة لتصفير النظام بالكامل (تُستدعى من الإعدادات)
function clearFullSystem() {
    if (confirm("⚠️ تحذير: سيتم مسح جميع الموظفين، السيارات، والعقود المسجلة وإعادة النظام لحالته الافتراضية. هل أنت متأكد؟")) {
        localStorage.clear();
        alert("تم إعادة ضبط النظام بنجاح! سيتم تحديث الصفحة.");
        window.location.reload();
    }
}

// تحديث مستمع التحميل ليغطي الصفحات الجديدة
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("rent-car-select")) {
        populateRentCarSelect();
    }
});


// ==========================================================================
// 🏢 7. منظومة الموردين وعقود الشراء (المحدثة بالتسعير التلقائي والإجمالي)
// ==========================================================================

const SUPPLIERS_STORAGE_KEY = "system_suppliers_v3";

function getSuppliers() {
    const data = localStorage.getItem(SUPPLIERS_STORAGE_KEY);
    if (!data) {
        const defaultSuppliers = [
            { id: 1, name: "شركة العيسائي للسيارات", contact: "أحمد الفهد", phone: "01234567", email: "info@alesayi.com" },
            { id: 2, name: "مجموعة بازرعة للتجارة", contact: "خالد المحضار", phone: "01765432", email: "supply@bazarah.com" }
        ];
        localStorage.setItem(SUPPLIERS_STORAGE_KEY, JSON.stringify(defaultSuppliers));
        return defaultSuppliers;
    }
    return JSON.parse(data);
}

function saveSuppliers(suppliers) {
    localStorage.setItem(SUPPLIERS_STORAGE_KEY, JSON.stringify(suppliers));
}

function addSupplier(event) {
    event.preventDefault();
    const suppliers = getSuppliers();
    const newId = suppliers.length > 0 ? Math.max(...suppliers.map(s => s.id)) + 1 : 1;
    
    const newSupplier = {
        id: newId,
        name: document.getElementById("sup-name").value,
        contact: document.getElementById("sup-contact").value,
        phone: document.getElementById("sup-phone").value,
        email: document.getElementById("sup-email").value
    };

    suppliers.push(newSupplier);
    saveSuppliers(suppliers);
    
    alert("تم تسجيل المورد الجديد بنجاح! 🏢");
    document.getElementById("add-supplier-form").reset();
    renderSuppliersTable();
}

function renderSuppliersTable() {
    const tbody = document.getElementById("suppliers-table-body");
    if (!tbody) return;
    
    const suppliers = getSuppliers();
    tbody.innerHTML = "";

    suppliers.forEach(sup => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td style="font-weight: 600;">${sup.name}</td>
            <td>${sup.contact}</td>
            <td>${sup.phone}</td>
            <td>${sup.email}</td>
            <td>
                <button class="action-btn btn-delete" style="background-color: #ef4444; padding: 4px 10px;" onclick="deleteSupplier(${sup.id})">حذف 🗑️</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteSupplier(id) {
    if (confirm("هل أنت متأكد من حذف هذا المورد؟")) {
        let suppliers = getSuppliers();
        suppliers = suppliers.filter(s => s.id !== id);
        saveSuppliers(suppliers);
        renderSuppliersTable();
    }
}

// تعبئة حقول صفحة عقد الشراء ومزامنة التسعير
function populatePurchaseForm() {
    const suppliers = getSuppliers();
    const supplierSelect = document.getElementById("purchase-supplier-select");
    if (supplierSelect) {
        supplierSelect.innerHTML = '<option value="">اختر المورد من القائمة...</option>';
        suppliers.forEach(sup => {
            const opt = document.createElement("option");
            opt.value = sup.id;
            opt.innerText = sup.name;
            supplierSelect.appendChild(opt);
        });
    }

    const cars = getCars();
    const carSelect = document.getElementById("purchase-existing-car");
    if (carSelect) {
        carSelect.innerHTML = '<option value="new">-- طراز جديد (ادخل تفاصيله بالأسفل) --</option>';
        cars.forEach(car => {
            const opt = document.createElement("option");
            opt.value = car.id;
            // نمرر السعر النظيف في الـ value ليسهل قراءته بالحسابات
            opt.setAttribute('data-price', car.price.replace(/,/g, ''));
            opt.innerText = `${car.title} (${car.model}) - المتوفر: ${car.quantity}`;
            carSelect.appendChild(opt);
        });
    }
    updatePurchaseCalculations(); // تشغيل الحسبة المبدئية صفرية
}

// دالة الحسابات والضرب الفورية والتلقائية (التفاعلية الحية)
function updatePurchaseCalculations() {
    const carSelect = document.getElementById("purchase-existing-car");
    const qtyInput = document.getElementById("purchase-quantity");
    const unitPriceInput = document.getElementById("purchase-unit-price");
    const totalInput = document.getElementById("purchase-total-price");
    
    if (!carSelect || !qtyInput) return;

    let unitPrice = 0;
    const qty = parseInt(qtyInput.value) || 1;

    if (carSelect.value === "new") {
        // إذا كان طراز جديد، نأخذ السعر المدخل في حقل السعر الجديد
        const newPriceField = document.getElementById("new-car-price");
        unitPrice = parseFloat(newPriceField ? newPriceField.value : 0) || 0;
    } else {
        // إذا كانت سيارة حالية، نجلب السعر الممرر مخفياً في الخيار
        const selectedOption = carSelect.options[carSelect.selectedIndex];
        unitPrice = parseFloat(selectedOption ? selectedOption.getAttribute('data-price') : 0) || 0;
    }

    // كتابة النتائج وتنسيقها في الحقول المقفلة لتبهر عين مدخل البيانات
    unitPriceInput.value = "$" + unitPrice.toLocaleString('en-US');
    totalInput.value = "$" + (unitPrice * qty).toLocaleString('en-US');
}

// معالجة وحفظ عقد الشراء وتغذية الأسطول
function processPurchaseContract(event) {
    event.preventDefault();

    const carSelect = document.getElementById("purchase-existing-car");
    const qtyInput = document.getElementById("purchase-quantity");
    const qtyToAdd = parseInt(qtyInput.value) || 1;
    let cars = getCars();

    if (carSelect.value !== "new") {
        const carId = parseInt(carSelect.value);
        const carIndex = cars.findIndex(c => c.id === carId);
        
        if (carIndex !== -1) {
            if (cars[carIndex].quantity === undefined) cars[carIndex].quantity = 0;
            cars[carIndex].quantity += qtyToAdd;
            cars[carIndex].status = "available"; 
            
            saveCars(cars);
            alert(`📥 تم توثيق عقد الشراء بنجاح!\nتمت زيادة مخزون (${cars[carIndex].title}) بمقدار +${qtyToAdd} نسخ.`);
            window.location.href = "cars-fleet.html";
            return;
        }
    }

    // طراز جديد تماماً
    const title = document.getElementById("new-car-title").value.trim();
    const model = document.getElementById("new-car-model").value.trim();
    const type = document.getElementById("new-car-type").value.trim();
    const price = document.getElementById("new-car-price").value.trim();

    if (!title || !model || !price) {
        alert("الرجاء ملء تفاصيل السيارة الجديدة المراد استيرادها!");
        return;
    }

    const newId = cars.length > 0 ? Math.max(...cars.map(c => c.id)) + 1 : 1;
    const formattedPrice = parseFloat(price).toLocaleString('en-US');

    const newImportedCar = {
        id: newId,
        title: title,
        model: model,
        type: type || "سيدان",
        price: formattedPrice,
        status: "available",
        quantity: qtyToAdd,
        img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=500&auto=format&fit=crop"
    };

    cars.push(newImportedCar);
    saveCars(cars);

    alert(`📥 تم اعتماد عقد الشراء بنجاح!\nتم تسجيل طراز جديد (${title}) وضخ كمية [${qtyToAdd}] في الأسطول.`);
    window.location.href = "cars-fleet.html";
}

// مستمع التحميل للصفحات والربط التلقائي للأحداث حياً
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("suppliers-table-body")) {
        renderSuppliersTable();
        const supForm = document.getElementById("add-supplier-form");
        if (supForm) supForm.addEventListener("submit", addSupplier);
    }
    if (document.getElementById("purchase-supplier-select")) {
        populatePurchaseForm();
        
        // ربط أحداث التحديث الفوري عند تغيير الحقول حياً
        document.getElementById("purchase-existing-car").addEventListener("change", updatePurchaseCalculations);
        document.getElementById("purchase-quantity").addEventListener("input", updatePurchaseCalculations);
    }
});



//-------------------------------

 login

//----------------------------
        function switchView(view) {
            const loginSec = document.getElementById('loginSection');
            const regSec = document.getElementById('registerSection');
            
            document.getElementById('loginMessage').className = 'message-box';
            document.getElementById('registerMessage').className = 'message-box';

            if(view === 'register') {
                loginSec.style.display = 'none';
                regSec.style.display = 'block';
            } else {
                loginSec.style.display = 'block';
                regSec.style.display = 'none';
            }
        }

        function handleRegister() {
            const name = document.getElementById('regName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value;
            const msgBox = document.getElementById('registerMessage');

            if(!name || !email || !password) {
                msgBox.textContent = "عذراً، يرجى ملء جميع الحقول المطلوبة.";
                msgBox.className = "message-box error";
                return;
            }

            let users = JSON.parse(localStorage.getItem('system_users')) || [];

            const isExist = users.some(user => user.email === email);
            if(isExist) {
                msgBox.textContent = "هذا البريد الإلكتروني مسجل في النظام مسبقاً!";
                msgBox.className = "message-box error";
                return;
            }

            const newUser = { name: name, email: email, password: password };
            users.push(newUser);

            localStorage.setItem('system_users', JSON.stringify(users));

            msgBox.textContent = "تم إنشاء حسابك وحفظ البيانات بنجاح! جاري تحويلك...";
            msgBox.className = "message-box success";

            localStorage.setItem('activeUser', JSON.stringify(newUser));

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1500);
        }

        function handleLogin() {
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;
            const msgBox = document.getElementById('loginMessage');

            if(!email || !password) {
                msgBox.textContent = "يرجى إدخال البريد الإلكتروني وكلمة المرور.";
                msgBox.className = "message-box error";
                return;
            }

            let users = JSON.parse(localStorage.getItem('system_users')) || [];
            const matchedUser = users.find(user => user.email === email && user.password === password);

            if(matchedUser) {
                msgBox.textContent = "تم التحقق بنجاح! مرحباً بك في النظام.";
                msgBox.className = "message-box success";
                
                localStorage.setItem('activeUser', JSON.stringify(matchedUser));

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1200);
            } else {
                msgBox.textContent = "بيانات الاعتماد غير صحيحة، أو الحساب غير موجود.";
                msgBox.className = "message-box error";
            }
        }

        // تطبيق الثيم المختار من النظام لحساب الشفافية (Light / Dark)
        document.documentElement.setAttribute('data-theme', localStorage.getItem('theme') || 'dark');
