'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const { TextEncoder } = require('node:util');

const authSource = fs.readFileSync(path.join(__dirname, '..', 'shared', 'auth.js'), 'utf8');

function createBrowser(localStorageData, pathname) {
    const sessionData = new Map();
    const redirects = [];
    const localStorage = {
        getItem: function (key) { return localStorageData.has(key) ? localStorageData.get(key) : null; },
        setItem: function (key, value) { localStorageData.set(key, String(value)); },
        removeItem: function (key) { localStorageData.delete(key); }
    };
    const sessionStorage = {
        getItem: function (key) { return sessionData.has(key) ? sessionData.get(key) : null; },
        setItem: function (key, value) { sessionData.set(key, String(value)); },
        removeItem: function (key) { sessionData.delete(key); }
    };
    const window = {
        crypto: webcrypto,
        TextEncoder: TextEncoder,
        location: {
            pathname: pathname || '/Home-Pages/Login.html',
            href: '',
            replace: function (url) { redirects.push(url); }
        },
        addEventListener: function () {},
        dispatchEvent: function () {}
    };
    const document = { addEventListener: function () {} };
    const context = {
        window: window,
        document: document,
        localStorage: localStorage,
        sessionStorage: sessionStorage,
        TextEncoder: TextEncoder,
        Uint8Array: Uint8Array,
        Date: Date,
        CustomEvent: function () {}
    };
    vm.runInNewContext(authSource, context);
    return {
        auth: window.CampusBitesAuth,
        localStorageData: localStorageData,
        sessionData: sessionData,
        redirects: redirects
    };
}

test('student account persists in browser storage and can sign in after a page reload', async function () {
    const localStorageData = new Map();
    const registrationPage = createBrowser(localStorageData);
    const registered = await registrationPage.auth.registerStudent({
        name: 'Test Student',
        studentId: 'STU-100',
        email: 'student@example.edu',
        password: 'StudentPass123'
    });

    assert.equal(registered.email, 'student@example.edu');
    const storedAccounts = JSON.parse(localStorageData.get('campusBites.studentAccounts'));
    assert.equal(storedAccounts.length, 1);
    assert.equal(storedAccounts[0].passwordHash.includes('StudentPass123'), false);

    const loginPage = createBrowser(localStorageData);
    const signedIn = await loginPage.auth.loginStudent('STU-100', 'StudentPass123');
    assert.equal(signedIn.id, registered.id);
    assert.equal(JSON.parse(loginPage.sessionData.get('campusBites.studentSession')).email, registered.email);
});

test('student registration rejects duplicate identifiers and login rejects an incorrect password', async function () {
    const browser = createBrowser(new Map());
    const account = {
        name: 'Test Student',
        studentId: 'STU-100',
        email: 'student@example.edu',
        password: 'StudentPass123'
    };
    await browser.auth.registerStudent(account);

    await assert.rejects(browser.auth.registerStudent(Object.assign({}, account, {
        email: 'another@example.edu'
    })), /already uses that email or student ID/);
    await assert.rejects(browser.auth.loginStudent(account.email, 'WrongPass123'), /incorrect/);
});

test('direct student and admin page visits immediately redirect to their matching login page', function () {
    const studentPage = createBrowser(new Map(), '/Student_Pages/Orders-Cart.html');
    const adminPage = createBrowser(new Map(), '/Admin_Pages/admin-orders.html');

    assert.deepEqual(studentPage.redirects, ['../Home-Pages/Login.html']);
    assert.deepEqual(adminPage.redirects, ['admin_login.html']);
});
