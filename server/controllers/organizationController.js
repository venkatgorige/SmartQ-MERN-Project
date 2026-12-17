import Organization from '../models/Organization.js';
import OrganizationApplication from '../models/OrganizationApplication.js';

// Submit Organization Application
export const createOrganization = async (req, res, next) => {
    try {
        const { name, email, phone, address, description } = req.body;

        if (!name || !email || !phone || !address) {
            res.status(400);
            throw new Error('Please provide all required organization details');
        }

        const existingOrganization = await Organization.findOne({ email });

        if (existingOrganization) {
            res.status(400);
            throw new Error('Organization already exists');
        }

        const organization = await Organization.create({
            name,
            email,
            phone,
            address,
            description,
            status: 'Pending'
        });

        const application = await OrganizationApplication.create({
            organization: organization._id,
            submittedBy: req.user._id,
            status: 'Pending'
        });

        res.status(201).json({
            success: true,
            message: 'Organization application submitted successfully',
            data: {
                organization,
                application
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get All Organizations
export const getOrganizations = async (req, res, next) => {
    try {
        const organizations = await Organization.find();

        res.json({
            success: true,
            count: organizations.length,
            data: organizations
        });
    } catch (error) {
        next(error);
    }
};