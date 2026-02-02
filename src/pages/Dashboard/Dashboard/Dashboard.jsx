import React, { useState, useEffect } from 'react';
import {
  FaUsers, FaMoneyBillWave, FaHandHoldingUsd, FaExchangeAlt,
  FaUserPlus, FaShieldAlt, FaChartLine, FaUserCheck,
  FaCreditCard, FaFileInvoiceDollar, FaCog, FaBell,
  FaSearch, FaFilter, FaDownload, FaEye, FaEdit, FaTrash,
  FaCheckCircle, FaTimesCircle, FaExclamationTriangle
} from 'react-icons/fa';
import { Line, Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { format } from 'date-fns';
import LineChartComp from '@/components/components/Charts/LineChartComp';
import PieChartComp from '@/components/components/Charts/PieChartComp';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);
import './Dashboard.css'
import { MainBtn } from '@/components/components/Buttons/ButtonComp';
import DashReportCard from '@/components/components/Cards/DashReportCard';
const Dashboard = () => {
  const [timeRange, setTimeRange] = useState('30d');

  // Mock Data
  const summaryCards = [
    {
      id: 1,
      title: "Total Accounts",
      value: "12,548",
      icon: <FaUsers size={20} />,
      change: "+5.2%",
      color: "blue",
      description: "Active bank accounts"
    },
    {
      id: 2,
      title: "Total Balance",
      value: "$4.8B",
      icon: <FaMoneyBillWave size={20} />,
      change: "+12.3%",
      color: "green",
      description: "Total deposits"
    },
    {
      id: 3,
      title: "Active Loans",
      value: "3,247",
      icon: <FaHandHoldingUsd size={20} />,
      change: "-2.1%",
      color: "orange",
      description: "Outstanding loans"
    },
    {
      id: 4,
      title: "Pending Transactions",
      value: "128",
      icon: <FaExchangeAlt size={20} />,
      change: "+8.4%",
      color: "red",
      description: "Awaiting approval"
    },
    {
      id: 5,
      title: "New Customers",
      value: "452",
      icon: <FaUserPlus size={20} />,
      change: "+15.7%",
      color: "purple",
      description: "This month"
    },
    {
      id: 6,
      title: "Fraud Alerts",
      value: "12",
      icon: <FaShieldAlt size={20} />,
      change: "-30%",
      color: "yellow",
      description: "Last 24 hours"
    },
  ];

  const recentTransactions = [
    {
      id: 1,
      account: "ACC-784512",
      customer: "John Smith",
      amount: "$25,000",
      type: "Wire Transfer",
      date: "2024-01-15 14:30",
      status: "pending",
      risk: "medium"
    },
    {
      id: 2,
      account: "ACC-451236",
      customer: "Maria Garcia",
      amount: "$8,500",
      type: "Withdrawal",
      date: "2024-01-15 13:15",
      status: "completed",
      risk: "low"
    },
    {
      id: 3,
      account: "ACC-963258",
      customer: "Robert Chen",
      amount: "$52,000",
      type: "International",
      date: "2024-01-15 11:45",
      status: "pending",
      risk: "high"
    },
    {
      id: 4,
      account: "ACC-741852",
      customer: "Sarah Johnson",
      amount: "$15,000",
      type: "Deposit",
      date: "2024-01-15 10:20",
      status: "completed",
      risk: "low"
    },
    {
      id: 5,
      account: "ACC-159753",
      customer: "Michael Brown",
      amount: "$38,000",
      type: "Loan Payment",
      date: "2024-01-15 09:05",
      status: "pending",
      risk: "medium"
    },
  ];

  const loanApplications = [
    { id: 1, customer: "David Wilson", amount: "$50,000", type: "Mortgage", date: "2024-01-14", status: "pending", creditScore: 720 },
    { id: 2, customer: "Lisa Taylor", amount: "$25,000", type: "Personal", date: "2024-01-14", status: "approved", creditScore: 680 },
    { id: 3, customer: "James Miller", amount: "$100,000", type: "Business", date: "2024-01-13", status: "rejected", creditScore: 620 },
    { id: 4, customer: "Emma Davis", amount: "$15,000", type: "Auto", date: "2024-01-13", status: "pending", creditScore: 750 },
    { id: 5, customer: "Thomas Anderson", amount: "$75,000", type: "Home Equity", date: "2024-01-12", status: "approved", creditScore: 690 },
  ];

  const securityAlerts = [
    { id: 1, type: "Failed Login Attempts", count: 23, severity: "medium", time: "2 hours ago" },
    { id: 2, type: "Unusual Withdrawal Pattern", count: 5, severity: "high", time: "5 hours ago" },
    { id: 3, type: "New Device Login", count: 12, severity: "low", time: "1 day ago" },
    { id: 4, type: "Multiple Country Access", count: 3, severity: "high", time: "2 days ago" },
  ];

  const revenueData = [
    { name: "Jan", Revenue: 1000000 },
    { name: "Feb", Revenue: 3000000 },
    { name: "Mar", Revenue: 2000000 },
    { name: "Apr", Revenue: 2780000 },
    { name: "May", Revenue: 1890000 },
    { name: "Jun", Revenue: 2390000 },
    { name: "Jul", Revenue: 3490000 },
  ];
  const assetsData = [
    { name: 'Savings', value: 400, fill: 'var(--text-secondary)' },
    { name: 'Checking', value: 300, fill: 'var(--accent-primary)' },
    { name: 'Investments', value: 300, fill: 'var(--bg-dark-blue)' },
    { name: 'Loans', value: 200, fill: '#9387ba' },
  ];
  const colors = [
    { name: "Savings", color: "text-secondary" },
    { name: "Checking", color: "accent-primary" },
    { name: "Investments", color: "bg-dark-blue" },
    { name: "Loans", color: "purple-color" },
  ]
  // const assetsData = {
  //   labels: ['Savings', 'Checking', 'Investments', 'Loans'],
  //   datasets: [
  //     {
  //       data: [45, 30, 15, 10],
  //       backgroundColor: [
  //         'rgb(34, 197, 94)',
  //         'rgb(59, 130, 246)',
  //         'rgb(168, 85, 247)',
  //         'rgb(234, 88, 12)'
  //       ],
  //       borderWidth: 1,
  //     }
  //   ]
  // };



  // Handlers
  const handleApproveTransaction = (id) => {
    alert(`Transaction ${id} approved`);
    // API call would go here
  };

  const handleRejectTransaction = (id) => {
    alert(`Transaction ${id} rejected`);
    // API call would go here
  };

  const handleApproveLoan = (id) => {
    alert(`Loan ${id} approved`);
    // API call would go here
  };

  const handleViewDetails = (id) => {
    alert(`Viewing details for ${id}`);
    // Navigate to details page
  };

  const handleExportReport = () => {
    alert('Exporting report...');
    // Export logic here
  };

  return (
    < >
      <div className="content admin-dashboard">
        {/* Header */}
        {/* <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-gray-600 mt-2">Welcome back, Admin. Here's what's happening with your bank today.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search accounts, transactions..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button className="relative p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                <FaBell className="text-gray-600" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  3
                </span>
              </button>
              <button className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                <FaCog className="text-gray-600" />
              </button>
            </div>
          </div>
        </div> */}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          {summaryCards.map((card) => (
            <DashReportCard
              key={card.title}
              title={card.title}
              value={card.value}
              description={card.description}
              icon={card.icon}
              change={card.change}
              color={card.color}
            />
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Revenue Chart */}
            <div className="main-card rounded-xl shadow-sm border p-6">
              <div className="flex flex-col items-start sm:flex-row sm:items-center justify-between mb-6">
                <div>
                  <h3>Revenue Trends</h3>
                  <p className="text-medium! text-grey">Monthly revenue overview</p>
                </div>
                <select
                  className="border border-gray-300 text-text-dark rounded-lg px-3 py-1 text-medium!"
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                >
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last Quarter</option>
                  <option value="1y">Last Year</option>
                </select>
              </div>
              <div className="h-83 ">
                <LineChartComp data={revenueData} label2="Revenue" />
                {/* <Line data={revenueData} options={chartOptions} /> */}
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="main-card rounded-xl shadow-sm border p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3>Recent Transactions</h3>
                  <p className="text-medium! text-grey">Requiring approval or review</p>
                </div>
                <button
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                  onClick={handleExportReport}
                >
                  <FaDownload /> Export
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-2 text-normal font-medium text-grey">Account</th>
                      <th className="text-left py-3 px-2 text-normal font-medium text-grey">Customer</th>
                      <th className="text-left py-3 px-2 text-normal font-medium text-grey">Amount</th>
                      <th className="text-left py-3 px-2 text-normal font-medium text-grey">Type</th>
                      <th className="text-left py-3 px-2 text-normal font-medium text-grey">Status</th>
                      <th className="text-left py-3 px-2 text-normal font-medium text-grey">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.map((transaction) => (
                      <tr key={transaction.id} className="border-b border-gray-100 dark:hover:bg-bg-grey">
                        <td className="py-3 px-2">
                          <div className="font-medium text-medium text-text-primary">{transaction.account}</div>
                          <div className="text-small text-text-secondary">{transaction.date}</div>
                        </td>
                        <td className="py-3 px-2 text-medium text-text-primary">{transaction.customer}</td>
                        <td className={`py-3 px-2 font-semibold text-medium ${transaction.type.includes('Withdrawal') ? 'text-red-600' : 'text-green-600'
                          }`}>
                          {transaction.amount}
                        </td>
                        <td className="py-3 px-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-small font-medium ${transaction.type === 'Wire Transfer' ? 'bg-blue-100 text-blue-800' :
                            transaction.type === 'Withdrawal' ? 'bg-red-100 text-red-800' :
                              transaction.type === 'International' ? 'bg-purple-100 text-purple-800' :
                                transaction.type === 'Deposit' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                            {transaction.type}
                          </span>
                        </td>
                        <td className="py-3 px-2">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-small font-medium ${transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                            transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                            }`}>
                            {transaction.status === 'completed' ? <FaCheckCircle /> :
                              transaction.status === 'pending' ? <FaExclamationTriangle /> : <FaTimesCircle />}
                            {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleApproveTransaction(transaction.id)}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                              title="Approve"
                            >
                              <FaCheckCircle size={15} />
                            </button>
                            <button
                              onClick={() => handleRejectTransaction(transaction.id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                              title="Reject"
                            >
                              <FaTimesCircle size={15} />
                            </button>
                            <button
                              onClick={() => handleViewDetails(transaction.id)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                              title="View Details"
                            >
                              <FaEye size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Security Alerts */}
            <div className="main-card rounded-xl shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Security Alerts</h3>
                <FaShieldAlt size={20} className="text-yellow-500" />
              </div>
              <div className="space-y-3">
                {securityAlerts.map((alert) => (
                  <div key={alert.id} className={`p-3 border-solid border-l-4! rounded-lg ${alert.severity === 'high' ? 'bg-red-50 border border-red-100 border-l-red-500!' :
                    alert.severity === 'medium' ? 'bg-yellow-50 border border-yellow-100 border-l-yellow-500!' : 'bg-blue-50 border border-blue-100 border-l-blue-500!'
                    }`}>
                    <div className="flex justify-between items-start sm:items-center">
                      <div>
                        <h4 className="font-medium text-normal!">{alert.type}</h4>
                        <p className="text-small text-grey">{alert.time}</p>
                      </div>
                      <span className={`w-32 text-center px-2 py-1 rounded text-small font-medium ${alert.severity === 'high' ? 'bg-red-100 text-red-800' :
                        alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800 ' : 'bg-blue-100 text-blue-800'
                        }`}>
                        {alert.count} cases
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <MainBtn details={{ title: "View All Alerts", classes: "secondary-btn bg-yellow-100! text-yellow-500! w-full text-medium! grow-1 mt-4" }} />

            </div>
          </div>

          {/* Right Column - Widgets */}
          <div className="space-y-6">
            {/* Assets Distribution */}
            <div className="main-card rounded-xl shadow-sm border p-6 pb-20! sm:pb-12! relative">
              <h3 className="text-large! font-semibold text-text-dark! mb-0!">Assets Distribution</h3>
              <div className="h-96">
                <PieChartComp data={assetsData} />
              </div>
              <div className='w-full grid grid-cols-2 sm:grid-cols-4 justify-center bottom-2 gap-x-3 md:gap-3 absolute'>
                {colors.map((item, i) => (
                  <div key={`color-${i}`} className="flex gap-2 items-center">
                    <div className={`rounded-full size-6`} style={{ backgroundColor: `var(--${item.color})` }}></div>
                    <span className="text-small text-text-primary">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Loan Applications */}
            <div className="main-card rounded-xl shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3>Loan Applications</h3>
                <span className="bg-red-100 text-red-800 text-small font-medium px-2.5 py-0.5 rounded-full">
                  2 Pending
                </span>
              </div>
              <div className="space-y-4">
                {loanApplications.map((loan) => (
                  <div key={loan.id} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-text-primary! text-normal!">{loan.customer}</h4>
                        <p className="text-small text-grey">{loan.type} • {loan.date}</p>
                      </div>
                      <span className={`text-small font-medium px-2 py-1 rounded ${loan.status === 'approved' ? 'bg-green-100 text-green-800' :
                        loan.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                        }`}>
                        {loan.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <div>
                        <span className="font-bold text-medium text-accent-primary!">{loan.amount}</span>
                        <div className="text-small text-grey mt-1">
                          Credit Score: {loan.creditScore}
                        </div>
                      </div>
                      {loan.status === 'pending' && (
                        <MainBtn details={{ title: "Review", classes: "secondary-btn text-small!" }} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        {/* <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-colors">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-lg mb-3">
                <FaUserCheck size={24} />
              </div>
              <span className="font-medium">Approve Accounts</span>
              <span className="text-sm text-gray-500 mt-1">12 pending</span>
            </button>
            <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-green-50 hover:border-green-200 transition-colors">
              <div className="p-3 bg-green-100 text-green-600 rounded-lg mb-3">
                <FaCreditCard size={24} />
              </div>
              <span className="font-medium">Review Transactions</span>
              <span className="text-sm text-gray-500 mt-1">128 pending</span>
            </button>
            <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-orange-50 hover:border-orange-200 transition-colors">
              <div className="p-3 bg-orange-100 text-orange-600 rounded-lg mb-3">
                <FaFileInvoiceDollar size={24} />
              </div>
              <span className="font-medium">Handle Loans</span>
              <span className="text-sm text-gray-500 mt-1">5 urgent</span>
            </button>
            <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-purple-50 hover:border-purple-200 transition-colors">
              <div className="p-3 bg-purple-100 text-purple-600 rounded-lg mb-3">
                <FaShieldAlt size={24} />
              </div>
              <span className="font-medium">Security Scan</span>
              <span className="text-sm text-gray-500 mt-1">Run now</span>
            </button>
          </div>
        </div> */}
      </div>
    </ >
  );
};

export default Dashboard;