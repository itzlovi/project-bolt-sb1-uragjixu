import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Building2, 
  LogOut, 
  CreditCard, 
  TrendingUp, 
  Send, 
  Download,
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const username = location.state?.username || 'User';
  const [showBalance, setShowBalance] = useState(true);

  const handleLogout = () => {
    navigate('/');
  };

  const balance = 75000;
  const transactions = [
    { id: 1, type: 'credit', amount: 5000, description: 'Salary Credit', date: '2024-01-15', time: '09:30 AM' },
    { id: 2, type: 'debit', amount: 2500, description: 'Online Shopping', date: '2024-01-14', time: '02:15 PM' },
    { id: 3, type: 'debit', amount: 1200, description: 'Grocery Store', date: '2024-01-13', time: '11:45 AM' },
    { id: 4, type: 'credit', amount: 3000, description: 'Freelance Payment', date: '2024-01-12', time: '04:20 PM' },
    { id: 5, type: 'debit', amount: 800, description: 'Restaurant', date: '2024-01-11', time: '08:30 PM' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="bg-orange-600 p-2 rounded-lg mr-3">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-orange-800">Canara Bank</h1>
                <p className="text-sm text-gray-600">Welcome back, {username}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 text-gray-700 hover:text-orange-600 transition-colors"
            >
              <LogOut className="h-5 w-5 mr-2" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Balance Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Account Balance</p>
                <div className="flex items-center">
                  {showBalance ? (
                    <p className="text-3xl font-bold text-gray-800">₹{balance.toLocaleString()}</p>
                  ) : (
                    <p className="text-3xl font-bold text-gray-800">₹****</p>
                  )}
                  <button
                    onClick={() => setShowBalance(!showBalance)}
                    className="ml-2 p-1 hover:bg-gray-100 rounded"
                  >
                    {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="bg-green-100 p-2 rounded-lg">
                <CreditCard className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="flex items-center text-sm text-green-600">
              <TrendingUp className="h-4 w-4 mr-1" />
              <span>+2.5% from last month</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-3 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
                <div className="flex items-center">
                  <Send className="h-5 w-5 text-orange-600 mr-3" />
                  <span className="text-gray-700">Send Money</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-gray-400" />
              </button>
              <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center">
                  <Download className="h-5 w-5 text-gray-600 mr-3" />
                  <span className="text-gray-700">Download Statement</span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Account Info */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Account Info</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Account Number</p>
                <p className="font-semibold text-gray-800">****1234</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Account Type</p>
                <p className="font-semibold text-gray-800">Savings</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Branch</p>
                <p className="font-semibold text-gray-800">Mumbai Central</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-2xl shadow-lg border border-orange-100">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">Recent Transactions</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center">
                    <div className={`p-2 rounded-full mr-4 ${
                      transaction.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {transaction.type === 'credit' ? (
                        <ArrowDownLeft className="h-5 w-5 text-green-600" />
                      ) : (
                        <ArrowUpRight className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{transaction.description}</p>
                      <p className="text-sm text-gray-600">{transaction.date} • {transaction.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${
                      transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 mb-2">Security Notice</h4>
          <p className="text-sm text-blue-700">
            Your account is protected by behavioral biometric authentication. 
            This session was verified using your unique typing pattern.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;