import Staff from '../models/Staff.js';
import User from '../models/User.js';
import Organization from '../models/Organization.js';
import Branch from '../models/Branch.js';
import Department from '../models/Department.js';
import Service from '../models/Service.js';
// Create Staff User Account
export const createStaffUser = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        const organization = req.user.organization;

        if (!organization) {
            return res.status(403).json({
                success: false,
                message: 'No organization assigned to this admin'
            });
        }

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email and password'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters'
            });
        }

        const existingOrganization = await Organization.findOne({
            _id: organization,
            status: 'Approved'
        });

        if (!existingOrganization) {
            return res.status(403).json({
                success: false,
                message: 'Organization is not approved'
            });
        }

        const userExists = await User.findOne({
            email: email.toLowerCase()
        });

        if (userExists) {
            return res.status(409).json({
                success: false,
                message: 'User already exists'
            });
        }

        const user = await User.create({
            name,
            email,
            password,
            phone,
            organization,
            role: 'Staff'
        });

        res.status(201).json({
            success: true,
            message: 'Staff user account created successfully',
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};
// Create Staff
export const createStaff = async (req, res, next) => {
    try {
        const {
            user,
            branch,
            department,
            designation,
            assignedServices = []
        } = req.body;

        const organization = req.user.organization;

        if (!organization) {
            return res.status(403).json({
                success: false,
                message: 'No organization assigned to this admin'
            });
        }

        if (!user || !branch || !department) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required staff details'
            });
        }

        const existingOrganization = await Organization.findOne({
            _id: organization,
            status: 'Approved'
        });

        if (!existingOrganization) {
            return res.status(403).json({
                success: false,
                message: 'Organization is not approved'
            });
        }

        const existingBranch = await Branch.findOne({
            _id: branch,
            organization
        });

        if (!existingBranch) {
            return res.status(404).json({
                success: false,
                message: 'Branch not found in your organization'
            });
        }

        const existingDepartment = await Department.findOne({
            _id: department,
            branch,
            organization
        });

        if (!existingDepartment) {
            return res.status(404).json({
                success: false,
                message: 'Department not found in this branch'
            });
        }

        const existingUser = await User.findById(user);

        if (!existingUser || existingUser.role !== 'Staff') {
            return res.status(400).json({
                success: false,
                message: 'Valid Staff user account is required'
            });
        }

        const existingStaff = await Staff.findOne({ user });

        if (existingStaff) {
            return res.status(409).json({
                success: false,
                message: 'This user is already registered as staff'
            });
        }

        if (assignedServices.length > 0) {
            const validServices = await Service.find({
                _id: { $in: assignedServices },
                organization,
                branch,
                department
            });

            if (validServices.length !== assignedServices.length) {
                return res.status(400).json({
                    success: false,
                    message: 'One or more assigned services are invalid'
                });
            }
        }

        const staff = await Staff.create({
            user,
            organization,
            branch,
            department,
            designation,
            assignedServices
        });

        res.status(201).json({
            success: true,
            message: 'Staff created successfully',
            data: staff
        });
    } catch (error) {
        next(error);
    }
};

// Get All Staff
export const getStaff = async (req, res, next) => {
    try {
        let query = {};

        if (req.user.role === 'OrganizationAdmin') {
            query.organization = req.user.organization;
        } else if (req.user.role === 'Staff') {
            query.user = req.user._id;
        } else {
            const approvedOrganizations = await Organization.find({
                status: 'Approved'
            }).select('_id');

            query.organization = {
                $in: approvedOrganizations.map(org => org._id)
            };
        }

        const staff = await Staff.find(query)
            .populate('user', 'name email phone')
            .populate('organization', 'name')
            .populate('branch', 'name')
            .populate('department', 'name')
            .populate('assignedServices', 'name');

        res.json({
            success: true,
            count: staff.length,
            data: staff
        });
    } catch (error) {
        next(error);
    }
};