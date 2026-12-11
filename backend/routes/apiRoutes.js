const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

const authCtrl = require('../controllers/authController');
const donorCtrl = require('../controllers/donorController');
const bloodHospCtrl = require('../controllers/bloodAndHospitalController');

// --- PUBLIC ROUTES ---
router.post('/auth/register', authCtrl.registerDonor);
router.post('/auth/login', authCtrl.login);
router.get('/stocks', bloodHospCtrl.getBloodStocks); // Bisa diakses publik & semua role

// --- ROLE: PENDONOR ---
router.post('/donor/request', verifyToken, authorizeRoles('pendonor', 'super_admin'), donorCtrl.createDonorRequest);
router.get('/donor/history', verifyToken, authorizeRoles('pendonor', 'super_admin'), donorCtrl.getMyDonorHistory);

// --- ROLE: ADMIN UTD ---
router.get('/utd/donors', verifyToken, authorizeRoles('admin_utd', 'super_admin'), donorCtrl.getAllDonorsForUTD);
router.get('/utd/donor-requests', verifyToken, authorizeRoles('admin_utd', 'admin_lab', 'super_admin'), donorCtrl.getAllDonorRequests);
router.put('/utd/donor-requests/:id', verifyToken, authorizeRoles('admin_utd', 'super_admin'), donorCtrl.verifyDonorByUTD);
router.get('/utd/hospital-requests', verifyToken, authorizeRoles('admin_utd', 'super_admin'), bloodHospCtrl.getAllHospitalRequests);
router.put('/utd/hospital-requests/:id', verifyToken, authorizeRoles('admin_utd', 'super_admin'), bloodHospCtrl.updateHospitalRequestStatus);

// --- ROLE: ADMIN LAB ---
router.post('/lab/process-blood', verifyToken, authorizeRoles('admin_lab', 'super_admin'), donorCtrl.processBloodByLab);
router.get('/lab/history', verifyToken, authorizeRoles('admin_lab', 'admin_utd', 'super_admin'), donorCtrl.getLabHistory);

// --- ROLE: MITRA RUMAH SAKIT ---
router.post('/hospital/request', verifyToken, authorizeRoles('rumah_sakit', 'super_admin'), bloodHospCtrl.createHospitalRequest);
router.get('/hospital/history', verifyToken, authorizeRoles('rumah_sakit', 'super_admin'), bloodHospCtrl.getMyHospitalRequests);

// --- ROLE: SUPER ADMIN ---
router.get('/superadmin/users', verifyToken, authorizeRoles('super_admin'), authCtrl.getAllUsers);
router.post('/superadmin/users', verifyToken, authorizeRoles('super_admin'), authCtrl.createUserBySuperAdmin);
router.put('/superadmin/users/:id', verifyToken, authorizeRoles('super_admin'), authCtrl.updateUserRole);
router.delete('/superadmin/users/:id', verifyToken, authorizeRoles('super_admin'), authCtrl.deleteUser);

module.exports = router;