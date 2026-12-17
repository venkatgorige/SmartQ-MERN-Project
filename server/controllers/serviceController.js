import Service from '../models/Service.js';
import Branch from '../models/Branch.js';
import Department from '../models/Department.js';
import Organization from '../models/Organization.js';

// Create Service
export const createService = async (req, res, next) => {
    try {
        const {
            branch,
            department,
            name,
            description,
            serviceType
        } = req.body;

        const organization = req.user.organization;

        if (!organization) {
            return res.status(403).json({
                success: false,
                message: 'No organization assigned to this admin'
            });
        }

        if (!branch || !department || !name || !serviceType) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required service details'
            });
        }

        if (!['Queue', 'Appointment'].includes(serviceType)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid service type'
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
            organization,
            branch
        });

        if (!existingDepartment) {
            return res.status(404).json({
                success: false,
                message: 'Department not found in this branch'
            });
        }

        const service = await Service.create({
            organization,
            branch,
            department,
            name,
            description,
            serviceType
        });

        res.status(201).json({
            success: true,
            message: 'Service created successfully',
            data: service
        });
    } catch (error) {
        next(error);
    }
};

// Get All Services
export const getServices = async (req, res, next) => {
    try {
        let query = {};

        if (req.user.role === 'OrganizationAdmin') {
            query.organization = req.user.organization;
        } else {
            const approvedOrganizations = await Organization.find({
                status: 'Approved'
            }).select('_id');

            query.organization = {
                $in: approvedOrganizations.map(org => org._id)
            };
        }

        const services = await Service.find(query)
            .populate('organization', 'name')
            .populate('branch', 'name')
            .populate('department', 'name');

        res.json({
            success: true,
            count: services.length,
            data: services
        });
    } catch (error) {
        next(error);
    }
};