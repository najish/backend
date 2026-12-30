const authorize = (...allowedRoles) => {

    return (req, res, next) => {

        if (!req.admin) {
            return res.status(401).json({
                success: false,
                message: 'Admin authentication required'
            });
        }

        const adminRoles = req.admin.roles.map(role => role.name);

        const hasPermission = allowedRoles.some(role =>
            adminRoles.includes(role)
        );

        if (!hasPermission) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to perform this action'
            });
        }

        next();
    };

};

module.exports = {
    authorize
};