import React from 'react';

const Admin = () => {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '30px', minHeight: '80vh' }}>
            {/* Sidebar */}
            <div className="card" style={{ height: '100%', padding: '20px' }}>
                <h3 style={{ marginBottom: '20px', color: '#6C63FF' }}>Admin Panel</h3>
                <ul style={{ listStyle: 'none' }}>
                    <li style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0', cursor: 'pointer', fontWeight: 'bold' }}>Dashboard</li>
                    <li style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0', cursor: 'pointer' }}>Manage Users</li>
                    <li style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0', cursor: 'pointer' }}>Manage Drivers</li>
                    <li style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0', cursor: 'pointer' }}>Manage Vehicles</li>
                    <li style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0', cursor: 'pointer' }}>Manage Bookings</li>
                    <li style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0', cursor: 'pointer' }}>Trip Monitoring</li>
                </ul>
            </div>

            {/* Main Content */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Widgets */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                    <div className="card" style={{ textAlign: 'center' }}>
                        <h4 style={{ color: '#666' }}>Total Trips</h4>
                        <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>1,234</p>
                    </div>
                    <div className="card" style={{ textAlign: 'center' }}>
                        <h4 style={{ color: '#666' }}>Active Drivers</h4>
                        <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'green' }}>45</p>
                    </div>
                    <div className="card" style={{ textAlign: 'center' }}>
                        <h4 style={{ color: '#666' }}>Revenue (est)</h4>
                        <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#6C63FF' }}>₹5.2L</p>
                    </div>
                    <div className="card" style={{ textAlign: 'center' }}>
                        <h4 style={{ color: '#666' }}>Pending Bookings</h4>
                        <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'orange' }}>12</p>
                    </div>
                </div>

                {/* Recent Activity / Trip Monitoring */}
                <div className="card" style={{ flex: 1 }}>
                    <h3>Live Trip Monitoring</h3>
                    <div style={{ marginTop: '20px', background: '#f9f9f9', height: '300px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <p style={{ color: '#999' }}>Map Widget Loading...</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;
