import React, { useMemo, useState, useEffect } from 'react'
import Table, { indexID } from '@/components/table'
import { Api } from '@/services/service';
import { useRouter } from 'next/router'
import moment from 'moment';
import { RxCrossCircled } from 'react-icons/rx'
import { FiFilter, FiSearch, FiCalendar, FiMail, FiPhone, FiUser, FiX } from 'react-icons/fi'
import isAuth from '@/components/isAuth';

function Queries(props) {
    const router = useRouter()
    const [GetInTouchData, setGetInTouchData] = useState([]);
    const [viewPopup, setviewPopup] = useState(false)
    const [popupData, setPopupData] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedDate, setSelectedDate] = useState('');
    const [pagination, setPagination] = useState({
        totalPages: 1,
        currentPage: 1,
        itemsPerPage: 10,
    });

    useEffect(() => {
        getInTouch(selectedDate || null, currentPage);
    }, [currentPage, selectedDate]);

    const getInTouch = (selectedDate, page = 1, limit = 10) => {
        props.loader(true);
        const data = {}
        if (selectedDate) {
            data.curDate = moment(new Date(selectedDate)).format();
        }

        Api("post", `get-getInTouch?page=${page}&limit=${limit}`, data, router).then(
            (res) => {
                console.log("res================>", res);
                props.loader(false);

                if (res?.status) {
                    setGetInTouchData(res?.data);
                    setPagination(res?.pagination);
                    setCurrentPage(res?.pagination?.currentPage);
                } else {
                    console.log(res?.data?.message);
                    props.toaster({ type: "error", message: res?.data?.message });
                }
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.data?.message });
                props.toaster({ type: "error", message: err?.message });
            }
        );
    };

    const handleReset = () => {
        setSelectedDate('');
        getInTouch(null, currentPage);
    };

    function name({ value }) {
        return (
            <div className="flex items-center justify-start px-4">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-[#0D34BF] to-[#1e40af] rounded-full flex items-center justify-center">
                        <FiUser className="text-white text-sm" />
                    </div>
                    <p className='text-gray-800 text-sm font-medium'>{value || 'N/A'}</p>
                </div>
            </div>
        )
    }

    function email({ value }) {
        return (
            <div className="flex items-center justify-start px-4">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center">
                        <FiMail className="text-white text-sm" />
                    </div>
                    <p className='text-gray-800 text-sm font-medium'>{value || 'N/A'}</p>
                </div>
            </div>
        )
    }

    function date({ value }) {
        return (
            <div className="flex items-center justify-start px-4">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center">
                        <FiCalendar className="text-white text-sm" />
                    </div>
                    <p className='text-gray-800 text-sm font-medium'>{moment(value).format('DD MMM YYYY')}</p>
                </div>
            </div>
        )
    }

    function mobile({ value }) {
        return (
            <div className="flex items-center justify-start px-4">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                        <FiPhone className="text-white text-sm" />
                    </div>
                    <p className='text-gray-800 text-sm font-medium'>{value || 'N/A'}</p>
                </div>
            </div>
        )
    }

    const info = ({ value, row }) => {
        return (
            <div className="p-4 flex items-center justify-center">
                <button 
                    className="px-4 py-2 bg-gradient-to-r from-[#0D34BF] to-[#1e40af] text-white text-sm font-medium rounded-lg hover:from-[#0a2a9f] hover:to-[#1d3dab] transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105" 
                    onClick={() => {
                        setviewPopup(true)
                        setPopupData(row.original)
                    }}
                >
                    <FiSearch className="inline mr-2" size={14} />
                    View Details
                </button>
            </div>
        );
    };

    const columns = useMemo(
        () => [
            {
                Header: "ID",
                Cell: indexID,
            },
            {
                Header: "NAME",
                accessor: 'first_name',
                Cell: name
            },
            {
                Header: "EMAIL",
                accessor: 'email',
                Cell: email
            },
            {
                Header: "DATE",
                accessor: 'createdAt',
                Cell: date
            },
            {
                Header: "MOBILE",
                accessor: 'phone',
                Cell: mobile
            },
            {
                Header: "ACTIONS",
                Cell: info,
            },
        ],
        []
    );

    return (
        <div className="min-h-screen h-full bg-trasparent mt-3 md:mt-3 px-3 overflow-y-scroll   scrollbar-hide overflow-scroll pb-28">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center space-x-4 ">
                        
                        <div>
                            <h1 className="md:text-4xl text-2xl font-bold text-white mb-4">Customer Queries</h1>
                            {/* <p className="text-gray-600 mt-1">Manage and review customer inquiries</p> */}
                        </div>
                    </div>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    {/* Filter Section */}
                    <div className="bg-gray-100 p-6 text-white">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <FiFilter className="text-xl text-gray-800" />
                                <h2 className="text-xl font-semibold text-gray-800">Filter Options</h2>
                            </div>
                        </div>
                        
                        <div className="mt-4 flex flex-col md:flex-row md:items-center md:space-x-4 space-y-3 md:space-y-0">
                            <div className="relative flex-1 max-w-xs">
                                <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-900 cursor-pointer" />
                                <input 
                                    className="w-full pl-10 pr-4 py-3 bg-white/10 backdrop-blur-sm border border-white/90 rounded-lg text-gray-500 placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/50 transition-all cursor-pointer"
                                    type="date" 
                                    placeholder="Select Date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                />
                            </div>
                            
                            <button
                                onClick={handleReset}
                                className="flex items-center justify-center px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/90 text-gray-800 rounded-lg font-medium hover:bg-white/20 transition-all duration-200"
                            >
                                <FiX className="mr-2" size={18} />
                                Reset Filters
                            </button>
                        </div>
                    </div>

                    {/* Table Content */}
                    <div className="p-6 min-h-screen">
                        {GetInTouchData && GetInTouchData.length > 0 ? (
                            <div className="overflow-hidden">
                                <Table
                                    columns={columns}
                                    data={GetInTouchData}
                                    pagination={pagination}
                                    onPageChange={(page) => setCurrentPage(page)}
                                    currentPage={currentPage}
                                    itemsPerPage={pagination.itemsPerPage}
                                />
                            </div>
                        ) : (
                            <div className="flex flex-col justify-center items-center pt-40 text-center">
                                <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
                                    <FiSearch className="text-gray-400 text-3xl" />
                                </div>
                                <h3 className="text-2xl font-semibold text-gray-800 mb-2">No queries found</h3>
                                <p className="text-gray-500 text-lg">Try adjusting your filters or check back later</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Enhanced Modal */}
                {viewPopup && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                        <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden">
                            {/* Modal Header */}
                            <div className="bg-gradient-to-r from-[#0D34BF] to-[#1e40af] p-6 text-white">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                            <FiSearch className="text-white text-lg" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-semibold">Query Details</h3>
                                            <p className="text-white/80 text-sm mt-1">Customer inquiry information</p>
                                        </div>
                                    </div>
                                    <button
                                        className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all duration-200"
                                        onClick={() => setviewPopup(false)}
                                    >
                                        <RxCrossCircled className="text-white text-xl" />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Content */}
                            <div className="p-6 max-h-96 overflow-y-auto">
                                <div className="bg-gray-50 rounded-xl p-6">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Customer Message</h4>
                                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                                        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                                            {popupData.description || 'No description available'}
                                        </p>
                                    </div>
                                </div>

                                {/* Additional Info */}
                                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-blue-50 rounded-lg p-4">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <FiUser className="text-[#0D34BF]" />
                                            <span className="font-medium text-gray-800">Customer</span>
                                        </div>
                                        <p className="text-gray-600">{popupData.first_name || 'N/A'}</p>
                                    </div>
                                    
                                    <div className="bg-green-50 rounded-lg p-4">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <FiMail className="text-emerald-600" />
                                            <span className="font-medium text-gray-800">Email</span>
                                        </div>
                                        <p className="text-gray-600">{popupData.email || 'N/A'}</p>
                                    </div>
                                    
                                    <div className="bg-purple-50 rounded-lg p-4">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <FiPhone className="text-purple-600" />
                                            <span className="font-medium text-gray-800">Phone</span>
                                        </div>
                                        <p className="text-gray-600">{popupData.phone || 'N/A'}</p>
                                    </div>
                                    
                                    <div className="bg-orange-50 rounded-lg p-4">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <FiCalendar className="text-orange-600" />
                                            <span className="font-medium text-gray-800">Date</span>
                                        </div>
                                        <p className="text-gray-600">
                                            {popupData.createdAt ? moment(popupData.createdAt).format('DD MMM YYYY, HH:mm') : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                                <button
                                    onClick={() => setviewPopup(false)}
                                    className="w-full px-6 py-3 bg-gradient-to-r from-[#0D34BF] to-[#1e40af] text-white font-medium rounded-lg hover:from-[#0a2a9f] hover:to-[#1d3dab] transition-all duration-200 shadow-md hover:shadow-lg"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default isAuth(Queries)