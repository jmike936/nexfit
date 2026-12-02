'use strict';
module.exports={
 testDir:'.',
 testMatch:['offline-sync.spec.cjs','workout-share-card.spec.cjs'],
 fullyParallel:false,
 reporter:'line',
 use:{baseURL:'http://127.0.0.1:4173',browserName:'chromium'},
 webServer:{command:'node server.cjs',url:'http://127.0.0.1:4173/tests/browser/fixtures/offline-sync.html',reuseExistingServer:!process.env.CI,timeout:30000}
};
