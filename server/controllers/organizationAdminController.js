import Organization from '../models/Organization.js';
import Branch from '../models/Branch.js';
import Department from '../models/Department.js';
import Service from '../models/Service.js';
import Staff from '../models/Staff.js';

// Get Organization Dashboard Summary
export const getOrganizationDashboard = async (req, res, next) => {
    try {
        const organizationId = req.user.organization;

        if (!organizationId) {
            return res.status(403).json({
                success: false,
                message: 'No organization assigned to this admin account'
            });
        }

        const [
            organization,
            branches,
            departments,
            services,
            staff
        ] = await Promise.all([
            Organization.findById(organizationId),
            Branch.countDocuments({ organization: organizationId }),
            Department.countDocuments({ organization: organizationId }),
            Service.countDocuments({ organization: organizationId }),
            Staff.countDocuments({ organization: organizationId })
        ]);

        if (!organization) {
            return res.status(404).json({
                success: false,
                message: 'Organization not found'
            });
        }

        res.json({
            success: true,
            data: {
                organization,
                totalBranches: branches,
                totalDepartments: departments,
                totalServices: services,
                totalStaff: staff
            }
        });
    } catch (error) {
        next(error);
    }
};