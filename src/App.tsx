import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import StudentTable from './components/StudentTable';
import AnalyticsCharts from './components/AnalyticsCharts';
import Predictions from './components/Predictions';
import UploadData from './components/UploadData';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'students':
        return (
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Students</h2>
            <StudentTable />
          </div>
        );
      case 'analytics':
        return <AnalyticsCharts />;
      case 'predictions':
        return <Predictions />;
      case 'upload':
        return <UploadData />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;
