import React, { useEffect, useState } from 'react'
import { useRouter } from "next/router";
import isAuth from '@/components/isAuth';
import { FiUsers, FiTrendingUp, FiDollarSign, FiMessageSquare, FiArrowUp, FiArrowDown } from 'react-icons/fi';
import { Api } from '@/services/service';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";
import { IoCartOutline } from "react-icons/io5";

function Home(props) {
  const router = useRouter();
  const [data, setData] = useState({});
  const [salesData, setSalesData] = useState([]);
  const [pieData, setpieData] = useState([]);
  const [products, setProducts] = useState([]);

  const datas = [
    { name: "08-07-2024", users: 50 },
    { name: "09-07-2024", users: 80 },
    { name: "10-07-2024", users: 110 },
    { name: "11-07-2024", users: 90 },
    { name: "12-07-2024", users: 150 },
    { name: "13-07-2024", users: 250 },
    { name: "14-07-2024", users: 180 },
    { name: "15-07-2024", users: 220 },
    { name: "16-07-2024", users: 290 },
    { name: "17-07-2024", users: 320 },
    { name: "18-07-2024", users: 350 },
    { name: "19-07-2024", users: 250 },
    { name: "20-07-2024", users: 300 },
    { name: "21-07-2024", users: 290 },
    { name: "22-07-2024", users: 320 },
    { name: "23-07-2024", users: 280 },
    { name: "24-07-2024", users: 300 },
  ];

  const dashboardStats = [
    {
      title: "Total Users",
      value: "40,689",
      change: "+8.5%",
      changeText: "Up from yesterday",
      trend: "up",
      icon: <FiUsers className="h-8 w-8" />,
      color: "blue",
      bgGradient: "from-blue-500 to-blue-600"
    },
    {
      title: "Total Profit",
      value: "10,293",
      change: "+1.3%",
      changeText: "Up from past week",
      trend: "up",
      icon: <FiTrendingUp className="h-8 w-8" />,
      color: "green",
      bgGradient: "from-green-500 to-green-600"
    },
    {
      title: "Total Transactions",
      value: "$89,000",
      change: "-4.3%",
      changeText: "Down from yesterday",
      trend: "down",
      icon: <FiDollarSign className="h-8 w-8" />,
      color: "purple",
      bgGradient: "from-purple-500 to-purple-600"
    },
    {
      title: "Queries",
      value: "12,599",
      change: "",
      changeText: "",
      trend: "",
      icon: <FiMessageSquare className="h-8 w-8" />,
      color: "orange",
      bgGradient: "from-orange-500 to-orange-600"
    }
  ];

  useEffect(() => {
    getStats();
    getSales();
    // getPieChartData();
    // getDailyTopSellingProduct();
  }, []);

  const getStats = async () => {
    props.loader(true);
    Api("get", "/getDashboardStats", "", router).then(
      (res) => {
        props.loader(false);
        console.log("res================>", res);
        setData(res.data);
      },
      (err) => {
        props.loader(false);
        console.log(err);
        props.toaster({ type: "error", message: err?.message });
      }
    );
  };

  const getSales = async () => {
    props.loader(true);
    Api("get", "/getSalesStats", "", router).then(
      (res) => {
        props.loader(false);
        console.log("res================>", res);
        let d = []
        res.data.series[0].data.forEach((element, index) => {
          d.push({
            name: res.data.categories[index], orders: element
          })
        });
        console.log(d)
        setSalesData(d);
      },
      (err) => {
        props.loader(false);
        console.log(err);
        props.toaster({ type: "error", message: err?.message });
      }
    );
  };

  const getPieChartData = async () => {
    props.loader(true);
    Api("get", "/getTopProductSales", "", router).then(
      (res) => {
        props.loader(false);
        console.log("res================>", res);
        setpieData(res.data);
      },
      (err) => {
        props.loader(false);
        console.log(err);
        props.toaster({ type: "error", message: err?.message });
      }
    );
  };

  const getDailyTopSellingProduct = async () => {
    props.loader(true);
    Api("get", "getDailyTopSellingProduct", "", router).then(
      (res) => {
        props.loader(false);
        console.log("res================>", res);
        setProducts(res.data);
      },
      (err) => {
        props.loader(false);
        console.log(err);
        props.toaster({ type: "error", message: err?.message });
      }
    );
  };

  return (
    <section className="w-full h-full bg-transparent md:pt-3 pt-1 pb-5 pl-5 pr-5">
      <div className="md:pt-0 pt-0 h-full overflow-scroll no-scrollbar md:pb-28 pb-10">
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-white font-bold md:text-4xl text-3xl md:pb-0 pb-3 tracking-tight">
            Dashboard Overview
          </h1>
        </div>

        <div className="md:pb-10">
          <section className="bg-transparent md:px-3 md:py-8 py-5 h-full w-full">
            <div className="grid md:grid-cols-4 grid-cols-1 w-full gap-6">

              {/* {dashboardStats.map((stat, index) => (
                <div
                  key={index}
                  className="relative w-full bg-white hover:bg-gray-50 shadow-lg hover:shadow-xl p-6 rounded-2xl transition-all duration-300 group overflow-hidden"
                >
                  <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.bgGradient} opacity-10 rounded-full transform translate-x-6 -translate-y-6 group-hover:scale-110 transition-transform duration-300`}></div>

                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex flex-col justify-start items-start flex-1">
                        <p className="text-gray-600 text-sm font-medium uppercase tracking-wide mb-2">
                          {stat.title}
                        </p>
                        <p className="text-gray-900 md:text-3xl text-2xl font-bold leading-tight">
                          {stat.value}
                        </p>
                      </div>

                      <div className={`p-3 bg-gradient-to-br ${stat.bgGradient} rounded-xl text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        {stat.icon}
                      </div>
                    </div>

                    {stat.change && (
                      <div className="flex justify-start items-center space-x-2">
                        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-semibold ${stat.trend === 'up'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                          }`}>
                          {stat.trend === 'up' ? (
                            <FiArrowUp className="h-3 w-3" />
                          ) : (
                            <FiArrowDown className="h-3 w-3" />
                          )}
                          <span>{stat.change}</span>
                        </div>
                        <p className="text-gray-500 text-sm">
                          {stat.changeText}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r ${stat.bgGradient} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}></div>
                </div>
              ))} */}


              <div className="relative w-full bg-white hover:bg-gray-50 shadow-lg hover:shadow-xl p-6 rounded-2xl transition-all duration-300 group overflow-hidden">
                <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 opacity-10 rounded-full transform translate-x-6 -translate-y-6 group-hover:scale-110 transition-transform duration-300`}></div>

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col justify-start items-start flex-1">
                      <p className="text-gray-600 text-sm font-medium uppercase tracking-wide mb-2">
                        Total Users
                      </p>
                      <p className="text-gray-900 md:text-3xl text-2xl font-bold leading-tight">
                        {data?.users?.total}
                      </p>
                    </div>

                    <div className={`p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <FiUsers className="h-8 w-8" />
                    </div>
                  </div>

                  <div className="flex justify-start items-center space-x-2">
                    <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700`}>
                      <span>{data?.users?.change}</span>
                    </div>
                  </div>
                </div>

                <div className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-blue-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}></div>
              </div>


              <div className="relative w-full bg-white hover:bg-gray-50 shadow-lg hover:shadow-xl p-6 rounded-2xl transition-all duration-300 group overflow-hidden">
                <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 opacity-10 rounded-full transform translate-x-6 -translate-y-6 group-hover:scale-110 transition-transform duration-300`}></div>

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col justify-start items-start flex-1">
                      <p className="text-gray-600 text-sm font-medium uppercase tracking-wide mb-2">
                        Total Products
                      </p>
                      <p className="text-gray-900 md:text-3xl text-2xl font-bold leading-tight">
                        {data?.products?.total}
                      </p>
                    </div>

                    <div className={`p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <FiTrendingUp className="h-8 w-8" />
                    </div>
                  </div>


                  <div className="flex justify-start items-center space-x-2">
                    <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 `}>
                      <span>{data?.products?.change}</span>
                    </div>
                  </div>
                </div>

                <div className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-green-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}></div>
              </div>

              <div className="relative w-full bg-white hover:bg-gray-50 shadow-lg hover:shadow-xl p-6 rounded-2xl transition-all duration-300 group overflow-hidden">
                <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 opacity-10 rounded-full transform translate-x-6 -translate-y-6 group-hover:scale-110 transition-transform duration-300`}></div>

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col justify-start items-start flex-1">
                      <p className="text-gray-600 text-sm font-medium uppercase tracking-wide mb-2">
                        Total Transactions
                      </p>
                      <p className="text-gray-900 md:text-3xl text-2xl font-bold leading-tight">
                        ₹{data?.transactions?.total}
                      </p>
                    </div>

                    <div className={`p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <FiDollarSign className="h-8 w-8" />
                    </div>
                  </div>


                  <div className="flex justify-start items-center space-x-2">
                    <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700`}>
                      <span>{data?.transactions?.change}</span>
                    </div>
                  </div>
                </div>

                <div className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-purple-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}></div>
              </div>

              <div className="relative w-full bg-white hover:bg-gray-50 shadow-lg hover:shadow-xl p-6 rounded-2xl transition-all duration-300 group overflow-hidden">
                <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 opacity-10 rounded-full transform translate-x-6 -translate-y-6 group-hover:scale-110 transition-transform duration-300`}></div>

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col justify-start items-start flex-1">
                      <p className="text-gray-600 text-sm font-medium uppercase tracking-wide mb-2">
                        Orders
                      </p>
                      <p className="text-gray-900 md:text-3xl text-2xl font-bold leading-tight">
                        {data?.orders?.total}
                      </p>
                    </div>

                    <div className={`p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <IoCartOutline className="h-8 w-8" />
                    </div>
                  </div>

                  <div className="flex justify-start items-center space-x-2">
                    <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700`}>
                      <span>{data?.orders?.change}</span>
                    </div>
                  </div>
                </div>

                <div className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-orange-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}></div>
              </div>
            </div>


            {/* <div className="mt-8 grid md:grid-cols-2 grid-cols-1 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-600">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  Performance Summary
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Active Users</span>
                    <span className="font-semibold text-gray-800">85%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full w-4/5"></div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-green-600">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  Growth Metrics
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Monthly Growth</span>
                    <span className="font-semibold text-green-600">+12.5%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full w-3/4"></div>
                  </div>
                </div>
              </div>
            </div> */}

            <div className="h-80 md:mt-10 mt-5 bg-white shadow-md rounded-lg pt-5 pb-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={salesData}
                  margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4355E7" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#4355E7" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                    }}
                    formatter={(value) => [`${value} orders`, "Total"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="orders"
                    stroke="#4355E7"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorUsers)"
                    activeDot={{ r: 6, fill: "#4355E7", stroke: "#fff", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}

export default isAuth(Home)