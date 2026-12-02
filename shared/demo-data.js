(function () {
    'use strict';

    const canteenKey = 'campusBites.adminCanteens';
    const menuKey = 'campusBites.adminMenu';

    if (localStorage.getItem(canteenKey) !== null || localStorage.getItem(menuKey) !== null) return;

    const canteens = [
        {
            id: 'demo-canteen-green-cafe',
            name: 'Campus Green Cafe',
            description: 'Illustrative demo listing near the library. Replace with verified campus details.',
            location: 'Library Concourse',
            active: true,
            openTime: '08:00',
            closeTime: '18:00',
            manager: '',
            phone: '',
            email: '',
            image: 'canteen-1.jpg',
            demo: true
        },
        {
            id: 'demo-canteen-atrium-kitchen',
            name: 'Atrium Kitchen',
            description: 'Illustrative demo listing in the academic block. Replace with verified campus details.',
            location: 'Central Academic Block',
            active: true,
            openTime: '09:00',
            closeTime: '20:00',
            manager: '',
            phone: '',
            email: '',
            image: 'canteen-2.jpg',
            demo: true
        },
        {
            id: 'demo-canteen-student-bistro',
            name: 'Student Centre Bistro',
            description: 'Illustrative demo listing at the student centre. Replace with verified campus details.',
            location: 'Student Activity Centre',
            active: true,
            openTime: '10:00',
            closeTime: '19:00',
            manager: '',
            phone: '',
            email: '',
            image: 'canteen-3.jpg',
            demo: true
        }
    ];

    const menuItems = [
        {
            id: 'demo-menu-avocado-egg-toast',
            canteen: 'demo-canteen-green-cafe',
            name: 'Avocado Egg Toast',
            description: 'Sourdough toast with smashed avocado and a soft egg.',
            price: 165,
            category: 'Breakfast',
            image: 'item-avocado-toast.jpg',
            available: true,
            demo: true
        },
        {
            id: 'demo-menu-grain-bowl',
            canteen: 'demo-canteen-green-cafe',
            name: 'Mediterranean Grain Bowl',
            description: 'A hearty grain bowl with greens, chickpeas, and seasonal vegetables.',
            price: 225,
            category: 'Lunch/Dinner',
            image: 'item-grain-bowl.jpg',
            available: true,
            demo: true
        },
        {
            id: 'demo-menu-matcha-latte',
            canteen: 'demo-canteen-atrium-kitchen',
            name: 'Matcha Latte',
            description: 'Whisked green tea with steamed milk, served hot or iced.',
            price: 140,
            category: 'Beverages',
            image: 'item-matcha-croissant.jpg',
            available: true,
            demo: true
        },
        {
            id: 'demo-menu-bibimbap',
            canteen: 'demo-canteen-student-bistro',
            name: 'Korean Bibimbap Bowl',
            description: 'Rice topped with seasoned vegetables and egg, with chilli sauce on the side.',
            price: 240,
            category: 'Lunch/Dinner',
            image: 'item-acai-bowl.jpg',
            available: true,
            demo: true
        }
    ];

    localStorage.setItem(canteenKey, JSON.stringify(canteens));
    localStorage.setItem(menuKey, JSON.stringify(menuItems));
}());
