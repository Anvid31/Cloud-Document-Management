interface RouteConfig {
    path: string;
    target: string;
}

const routesConfig: RouteConfig[] = [
    {
        path: '/auth',
        target: 'http://auth-service:3000'
    },
    {
        path: '/documents',
        target: 'http://document-service:3000'
    },
    {
        path: '/storage',
        target: 'http://storage-service:3000'
    }
];

export default routesConfig;