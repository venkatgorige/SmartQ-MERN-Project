import Department from '../models/Department.js';
import Branch from '../models/Branch.js';
import Organization from '../models/Organization.js';

// Create Department
export const createDepartment = async (req, res, next) => {
    try {
        const { branch, name, description } = req.body;

        const organization = req.user.organization;

        if (!organization) {
            return res.status(403).json({
                success: false,
                message: 'No organization assigned to this admin'
            });
        }

        if (!branch || !name) {
            return res.status(400).json({
                success: false,
                message: 'Please provide branch and department name'
            });
        }

        const existingOrganization = await Organization.findById(organization);

        if (!existingOrganization || existingOrganization.status !== 'Approved') {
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

        const department = await Department.create({
            organization,
            branch,
            name,
            description
        });

        res.status(201).json({
            success: true,
            message: 'Department created successfully',
            data: department
        });
    } catch (error) {
        next(error);
    }
};

// Get All Departments
export const getDepartments = async (req, res, next) => {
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

        const departments = await Department.find(query)
            .populate('organization', 'name')
            .populate('branch', 'name');

        res.json({
            success: true,
            count: departments.length,
            data: departments
        });
    } catch (error) {
        next(error);
    }
};