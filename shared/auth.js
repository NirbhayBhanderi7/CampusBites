(function () {
    'use strict';

    const STUDENT_ACCOUNTS_KEY = 'campusBites.studentAccounts';
    const STUDENT_SESSION_KEY = 'campusBites.studentSession';
    const ADMIN_SESSION_KEY = 'campusBites.adminLoggedIn';
    const ORDERS_KEY = 'campusBites.sharedOrders';

    function readJson(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value === null ? fallback : JSON.parse(value);
        } catch (error) {
            return fallback;
        }
    }

    function writeJson(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function getStudentAccounts() {
        const accounts = readJson(STUDENT_ACCOUNTS_KEY, []);
        return Array.isArray(accounts) ? accounts : [];
    }

    function createSalt() {
        if (!window.crypto || !window.crypto.getRandomValues) {
            throw new Error('Secure browser storage is unavailable. Use a current browser to create an account.');
        }
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        return Array.from(bytes, function (byte) {
            return byte.toString(16).padStart(2, '0');
        }).join('');
    }

    async function hashPassword(password, salt) {
        if (!window.crypto || !window.crypto.subtle || !window.TextEncoder) {
            throw new Error('Password hashing is unavailable in this browser.');
        }
        const data = new window.TextEncoder().encode(salt + ':' + password);
        const digest = await window.crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(digest), function (byte) {
            return byte.toString(16).padStart(2, '0');
        }).join('');
    }

    async function registerStudent(account) {
        const email = account.email.trim().toLowerCase();
        const studentId = account.studentId.trim().toUpperCase();
        const accounts = getStudentAccounts();
        if (accounts.some(function (item) {
            return item.email === email || item.studentId === studentId;
        })) {
            throw new Error('An account already uses that email or student ID.');
        }
        const salt = createSalt();
        const student = {
            id: 'student-' + Date.now(),
            name: account.name.trim(),
            studentId: studentId,
            email: email,
            salt: salt,
            passwordHash: await hashPassword(account.password, salt),
            createdAt: new Date().toISOString()
        };
        accounts.push(student);
        writeJson(STUDENT_ACCOUNTS_KEY, accounts);
        return {
            id: student.id,
            name: student.name,
            studentId: student.studentId,
            email: student.email
        };
    }

    async function loginStudent(identifier, password) {
        const normalized = identifier.trim().toLowerCase();
        const account = getStudentAccounts().find(function (item) {
            return item.email === normalized || item.studentId.toLowerCase() === normalized;
        });
        if (!account || await hashPassword(password, account.salt) !== account.passwordHash) {
            throw new Error('Email/student ID or password is incorrect.');
        }
        const student = {
            id: account.id,
            name: account.name,
            studentId: account.studentId,
            email: account.email
        };
        sessionStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(student));
        return student;
    }

    function getStudentSession() {
        try {
            const value = sessionStorage.getItem(STUDENT_SESSION_KEY);
            return value ? JSON.parse(value) : null;
        } catch (error) {
            return null;
        }
    }

    function logoutStudent() {
        sessionStorage.removeItem(STUDENT_SESSION_KEY);
    }

    function isAdminLoggedIn() {
        return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    }

    function logoutAdmin() {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }

    function updateStudentProfile(profile) {
        const currentStudent = getStudentSession();
        if (!currentStudent) throw new Error('Please sign in again to update your profile.');
        const name = profile.name.trim();
        const studentId = profile.studentId.trim().toUpperCase();
        const email = profile.email.trim().toLowerCase();
        if (name.length < 2 || name.length > 100 || !/^[\p{L}][\p{L}\s.'-]*$/u.test(name)) {
            throw new Error('Enter a valid name containing letters only.');
        }
        if (!/^[A-Z0-9-]{3,40}$/.test(studentId)) {
            throw new Error('Use 3 to 40 letters, numbers, or hyphens for the student ID.');
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
            throw new Error('Enter a valid email address.');
        }
        const accounts = getStudentAccounts();
        const account = accounts.find(function (item) { return item.id === currentStudent.id; });
        if (!account) throw new Error('Student account was not found in this browser.');
        if (accounts.some(function (item) {
            return item.id !== account.id && (item.email === email || item.studentId === studentId);
        })) {
            throw new Error('That email or student ID is already in use.');
        }
        account.name = name;
        account.studentId = studentId;
        account.email = email;
        writeJson(STUDENT_ACCOUNTS_KEY, accounts);
        const updatedStudent = {
            id: account.id,
            name: account.name,
            studentId: account.studentId,
            email: account.email
        };
        sessionStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(updatedStudent));
        return updatedStudent;
    }

    function getOrders() {
        const orders = readJson(ORDERS_KEY, []);
        return Array.isArray(orders) ? orders : [];
    }

    function saveOrders(orders) {
        writeJson(ORDERS_KEY, orders);
        window.dispatchEvent(new CustomEvent('campusBites:ordersChanged'));
    }

    function placeStudentOrder(order) {
        const student = getStudentSession();
        if (!student) throw new Error('Please sign in before placing an order.');
        const items = Array.isArray(order.items) ? order.items : [];
        if (!items.length) throw new Error('Your cart is empty.');
        let canteenAddress = order.canteenAddress || '';
        if (!canteenAddress) {
            const canteens = readJson('campusBites.adminCanteens', []);
            const canteen = Array.isArray(canteens) ?
                canteens.find(function (item) { return item.name === (order.canteenName || items[0].canteenName); }) :
                null;
            canteenAddress = canteen ? (canteen.location || 'Canteen counter') : 'Canteen counter';
        }
        const subtotal = items.reduce(function (sum, item) {
            return sum + Number(item.price) * Number(item.quantity || 1);
        }, 0);
        const allOrders = getOrders();
        const id = String(Date.now()).slice(-8);
        const created = {
            id: id,
            studentId: student.studentId,
            studentName: student.name,
            studentEmail: student.email,
            canteenName: order.canteenName || items[0].canteenName || 'Canteen',
            canteenAddress: canteenAddress,
            fulfillment: order.fulfillment || 'pickup',
            note: order.note || '',
            items: items,
            subtotal: subtotal,
            total: subtotal,
            status: 'Pending',
            placedAt: new Date().toISOString()
        };
        allOrders.unshift(created);
        saveOrders(allOrders);
        return created;
    }

    function getStudentOrders() {
        const student = getStudentSession();
        if (!student) return [];
        return getOrders().filter(function (order) {
            return order.studentId === student.studentId ||
                order.studentEmail === student.email;
        });
    }

    function updateOrderStatus(orderId, status) {
        const validStatuses = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
        if (!validStatuses.includes(status)) throw new Error('Choose a valid order status.');
        const orders = getOrders();
        const order = orders.find(function (item) { return item.id === String(orderId); });
        if (!order) throw new Error('Order not found.');
        order.status = status;
        saveOrders(orders);
        return order;
    }

    function protectStudentPage(loginUrl) {
        if (getStudentSession()) return true;
        sessionStorage.setItem('campusBites.returnUrl', window.location.href);
        window.location.replace(loginUrl);
        return false;
    }

    function protectAdminPage(loginUrl) {
        if (isAdminLoggedIn()) return true;
        window.location.replace(loginUrl);
        return false;
    }

    window.CampusBitesAuth = {
        registerStudent: registerStudent,
        loginStudent: loginStudent,
        getStudentSession: getStudentSession,
        logoutStudent: logoutStudent,
        updateStudentProfile: updateStudentProfile,
        isAdminLoggedIn: isAdminLoggedIn,
        logoutAdmin: logoutAdmin,
        placeStudentOrder: placeStudentOrder,
        getOrders: getOrders,
        getStudentOrders: getStudentOrders,
        updateOrderStatus: updateOrderStatus,
        protectStudentPage: protectStudentPage,
        protectAdminPage: protectAdminPage
    };

    window.addEventListener('storage', function (event) {
        if (event.key === ORDERS_KEY) {
            window.dispatchEvent(new CustomEvent('campusBites:ordersChanged'));
        }
    });

    function guardCurrentPage() {
        const inAdmin = window.location.pathname.indexOf('/Admin_Pages/') !== -1;
        const inStudent = window.location.pathname.indexOf('/Student_Pages/') !== -1;
        if (inAdmin && !window.location.pathname.toLowerCase().endsWith('admin_login.html')) {
            protectAdminPage('admin_login.html');
        } else if (inStudent) {
            protectStudentPage('../Home-Pages/Login.html');
        }
    }

    guardCurrentPage();
    window.addEventListener('pageshow', guardCurrentPage);
}());
