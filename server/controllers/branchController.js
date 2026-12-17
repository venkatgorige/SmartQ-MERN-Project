import Branch from '../models/Branch.js';
import Organization from '../models/Organization.js';

// Create Branch
export const createBranch = async (req, res, next) => {
    try {
        const { name, address, phone } = req.body;

        const organization = req.user.organization;

        if (!organization) {
            return res.status(403).json({
                success: false,
                message: 'No organization assigned to this admin'
            });
        }

        if (!name || !address) {
            return res.status(400).json({
                success: false,
                message: 'Please provide branch name and address'
            });
        }

        const existingOrganization = await Organization.findById(organization);

        if (!existingOrganization || existingOrganization.status !== 'Approved') {
            return res.status(403).json({
                success: false,
                message: 'Organization is not approved'
            });
        }

        const branch = await Branch.create({
            organization,
            name,
            address,
            phone
        });

        res.status(201).json({
            success: true,
            message: 'Branch created successfully',
            data: branch
        });
    } catch (error) {
        next(error);
    }
};

// Get Organization Branches
export const getBranches = async (req, res, next) => {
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

        const branches = await Branch.find(query)
            .populate('organization', 'name');

        res.json({
            success: true,
            count: branches.length,
            data: branches
        });
    } catch (error) {
        next(error);
    }
};   