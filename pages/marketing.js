import React, { useContext, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router';
import { userContext } from './_app';
import { Api } from '@/services/service';
import Table, { indexID } from '@/components/table'
import moment from 'moment';
import { AiOutlineCheck } from 'react-icons/ai';
import {  FiSearch, FiCalendar, FiMail, FiPhone} from 'react-icons/fi'

import {
    FiBell,
    FiSend,
    FiUsers,
    FiFilter,
    FiCheck,
    FiX
} from 'react-icons/fi';

function Marketing(props) {
    const [tab, setTab] = useState('notifications')
    const router = useRouter()
    const [notification, setNotification] = useState('')
    const [SortedBookings, setSortedBookings] = useState([])
    const [selected, setSelected] = useState([])
    const [allSelected, setAllSelected] = useState(false)
    const [user, setUser] = useContext(userContext);
    const [newsletterData, setNewsletterData] = useState([]);
    const [customerSelected, setCustomerSelected] = useState('USER')
    const [currentPage, setCurrentPage] = useState(1);
    const [pagination, setPagination] = useState({
        totalPages: 1,
        currentPage: 1,
        itemsPerPage: 10,
    });

    useEffect(() => {
        getuserlist(customerSelected, currentPage)
    }, [currentPage])

    useEffect(() => {
        let updated = SortedBookings.map((book) => {
            if (allSelected) {
                book.checked = true
                return book
            }
            else {
                book.checked = false
                return book
            }
        })
        console.log(updated)
        setSortedBookings(updated)
    }, [allSelected])

    const nameHandler = ({ value }) => {
        return (
            <div className=' p-4  flex items-center  justify-center'>
                <p className='font-semibold text-lg'>{value}</p>
            </div>
        )
    }

    const statusHandler = ({ value }) => {
        return (
            <div className=' p-4 flex items-center  justify-center'>
                <p className={`font-semibold text-lg `}>{value}</p>
            </div>
        )
    }

    const checkBoxHandler = ({ value, row }) => {
        return (
            <div className=' p-4 flex items-center  justify-center'>
                <div className={`w-5 h-5 ${selected.includes(value) && 'bg-custom-red'} ${(row.original.checked) && 'bg-custom-red'} border border-custom-red flex items-center justify-center cursor-pointer`}
                    onClick={() => {
                        let updated = SortedBookings.map((book) => {
                            if (book._id === value) {
                                book.checked = !book.checked
                                return book
                            }
                            return book
                        })
                        setSortedBookings(updated)
                        console.log(updated)
                    }}
                >
                    <AiOutlineCheck className={`font-semibold  ${(row.original.checked) ? 'text-white' : 'text-white'}`} />
                </div>
            </div>
        )
    }

    const columns = useMemo(() => [
        {
            Header: "SELECT",
            accessor: "_id",
            Cell: checkBoxHandler
        },
        {
            Header: "NAME",
            accessor: "username",
            Cell: nameHandler
        },
        {
            Header: "EMAIL",
            accessor: "email",
            Cell: statusHandler
        },
        {
            Header: "NUMBER",
            accessor: "number",
            Cell: nameHandler
        },
        {
            Header: "PIN CODE",
            accessor: "pincode",
            Cell: nameHandler
        },
    ], [SortedBookings, allSelected])

    function name({ value }) {
        return (
            < div>
                <p className='text-custom-black text-base font-normal text-center'>{value}</p>
            </div>
        )
    }

    function email({ value }) {
        return (
            < div>
                <p className='text-custom-black text-base font-normal text-center'>{value}</p>
            </div>
        )
    }

    function date({ value }) {
        return (
            < div>
                <p className='text-custom-black text-base font-normal text-center'>{moment(value).format('DD MMM YYYY')}</p>
            </div>
        )
    }

    function mobile({ value }) {
        return (
            < div>
                <p className='text-custom-black text-base font-normal text-center'>{value}</p>
            </div>
        )
    }

    const info = ({ value, row }) => {
        console.log(row.original)
        return (
            <div className=" p-4  flex items-center  justify-center">
                <button className="h-[38px] w-[93px] bg-[#00000020] text-black text-base	font-normal rounded-[8px]"
                // onClick={() => {
                //     setviewPopup(true)
                //     setPopupData(row.original)
                // }}
                >See</button>
            </div>
        );
    };

    const columnss = useMemo(
        () => [
            {
                Header: "ID",
                // accessor: "_id",
                Cell: indexID,
            },
            {
                Header: "NAME",
                accessor: 'username',
                Cell: name
            },
            {
                Header: "E-mail",
                accessor: 'email',
                Cell: email
            },
            {
                Header: "DATE",
                accessor: 'createdAt',
                Cell: date
            },
            {
                Header: "Mobile",
                accessor: 'number',
                Cell: mobile
            },
            {
                Header: "See Details",
                // accessor: "view",
                Cell: info,
            },
        ],
        []
    );

    const getuserlist = async (e) => {
        props.loader(true);
        Api("get", `getuserlist/${e}`, "", router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setSortedBookings(res.data)
                // setPagination(res?.pagination);
                // setCurrentPage(res?.pagination?.currentPage);
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    };

    const sendNotification = () => {
        let users = Array.from(new Set(
            SortedBookings.filter((book) => {
                if (book.checked) {
                    return book
                }
            })
                .map((book) => book._id)
        ))
        if (!notification) {
            props.toaster({ type: "error", message: "Notification Required" })
            return
        }
        if (users.length === 0) {
            props.toaster({ type: "error", message: "Select Bookings" })
            return
        }
        props.loader(true);
        Api("post", 'createBulkNotification ', { description: notification, for: users }, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setNotification('')
                setAllSelected(false)
                props.toaster({ type: 'success', message: res.message });
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    return (
        <section className="w-full h-full bg-transparent md:pt-5 pt-2 pb-5 ">
            <p className="text-white font-bold  md:text-[32px] text-2xl md:pb-0 pb-3 px-3">Marketing</p>

            <section className="px-3 md:pt-6 pt-3 md:pb-32 pb-[135px] bg-white h-full rounded-2xl shadow-xl overflow-auto md:mt-9 mt-5">

                {/* Tab Navigation */}
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <button
                        className={`
                        relative flex items-center justify-center space-x-3 h-14 px-8 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105
                        ${tab === 'notifications'
                                ? 'bg-blue-600 text-white shadow-lg'
                                : 'bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50'
                            }
                    `}
                        onClick={() => setTab('notifications')}
                    >
                        <FiBell className="h-5 w-5" />
                        <span>Push Notifications</span>

                    </button>

                    <button
                        className={`
                        relative flex items-center justify-center space-x-3 h-14 px-8 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105
                        ${tab === 'Newsletter'
                                ? 'bg-blue-600 text-white shadow-lg'
                                : 'bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50'
                            }
                    `}
                        onClick={() => setTab('Newsletter')}
                    >
                        <FiMail className="h-5 w-5" />
                        <span>Newsletter</span>
                    </button>
                </div>

                {/* Notifications Tab */}
                {tab === 'notifications' && (
                    <div className="bg-gradient-to-br from-blue-50 to-white border-2 border-blue-100 rounded-2xl p-0 md:p-5 shadow-sm">
                        {/* Header */}
                        <div className="flex items-center space-x-3 mb-6 p-2">
                            <div className="p-3 bg-blue-600 rounded-xl">
                                <FiBell className="h-6 w-6 text-white" />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                                Send Notification
                            </h2>
                        </div>

                        {/* Message Input */}
                        <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm border border-gray-200 mb-6 m-2">
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                                Notification Message
                            </label>
                            <div className="relative">
                                <textarea
                                    className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl p-4 text-gray-800 placeholder-gray-500 outline-none focus:border-blue-600 focus:bg-white transition-all duration-200 resize-none"
                                    rows={5}
                                    value={notification}
                                    placeholder="Type your notification message here..."
                                    onChange={(e) => setNotification(e.target.value)}
                                />
                                <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                                    {notification.length}/500
                                </div>
                            </div>
                        </div>

                        {/* Control Panel */}
                        <div className="bg-white rounded-xl p-4 md:p-6 shadow-sm border border-gray-200 mb-6 m-2">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0 lg:space-x-6">

                                {/* Send Button */}
                                <button
                                    className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-lg transform hover:scale-105"
                                    onClick={sendNotification}
                                >
                                    <FiSend className="h-5 w-5" />
                                    <span>Send Notification</span>
                                </button>

                                {/* User Type Filter */}
                                <div className="flex items-center space-x-3">
                                    <div className="flex items-center space-x-2">
                                        <FiFilter className="h-5 w-5 text-gray-600" />
                                        <label className="text-sm font-semibold text-gray-700">Filter:</label>
                                    </div>
                                    <select
                                        className="px-4 py-2 bg-gray-50 border-2 border-gray-200 text-gray-800 rounded-xl outline-none focus:border-blue-600 focus:bg-white transition-all duration-200"
                                        value={customerSelected}
                                        onChange={(newValue) => {
                                            console.log(newValue.target.value);
                                            setCustomerSelected(newValue.target.value);
                                            getuserlist(newValue.target.value);
                                            setAllSelected(false);
                                        }}
                                    >
                                        <option value="USER">Customers</option>
                                        <option value="SELLER">Sellers</option>
                                    </select>
                                </div>

                                {/* Select All Toggle */}
                                <button
                                    className={`flex items-center justify-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${allSelected
                                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                                        }`}
                                    onClick={() => setAllSelected(!allSelected)}
                                >
                                    {allSelected ? <FiX className="h-4 w-4" /> : <FiCheck className="h-4 w-4" />}
                                    <span>{allSelected ? "Unselect All" : "Select All"}</span>
                                </button>
                            </div>
                        </div>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 m-2">
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                        <FiUsers className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Total Selected</p>
                                        <p className="text-xl font-bold text-gray-800">
                                            {SortedBookings?.filter(item => item.selected)?.length || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                        <FiCheck className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Ready to Send</p>
                                        <p className="text-xl font-bold text-gray-800">
                                            {notification.length > 0 ? 'Yes' : 'No'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-purple-100 rounded-lg">
                                        <FiMail className="h-5 w-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">User Type</p>
                                        <p className="text-xl font-bold text-gray-800">
                                            {customerSelected === 'USER' ? 'Customers' : 'Sellers'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Table Container */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-4 bg-gray-50 border-b border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-800">User Selection</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <Table
                                    columns={columns}
                                    data={SortedBookings}
                                    pagination={pagination}
                                    onPageChange={(page) => setCurrentPage(page)}
                                    currentPage={currentPage}
                                    itemsPerPage={pagination.itemsPerPage}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Newsletter Tab */}
                {tab === 'Newsletter' && (
                    <div className="bg-gradient-to-br from-blue-50 to-white border-2 border-blue-100 rounded-2xl p-6 md:p-8 shadow-sm">
                        {/* Header */}
                        <div className="flex items-center space-x-3 mb-6">
                            <div className="p-3 bg-blue-600 rounded-xl">
                                <FiMail className="h-6 w-6 text-white" />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                                Newsletter Subscribers
                            </h2>
                        </div>

                        {/* Newsletter Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                        <FiMail className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Total Subscribers</p>
                                        <p className="text-xl font-bold text-gray-800">
                                            {newsletterData?.length || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                        <FiCheck className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Active</p>
                                        <p className="text-xl font-bold text-gray-800">95%</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-yellow-100 rounded-lg">
                                        <FiBell className="h-5 w-5 text-yellow-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">This Month</p>
                                        <p className="text-xl font-bold text-gray-800">+12</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                                <div className="flex items-center space-x-3">
                                    <div className="p-2 bg-purple-100 rounded-lg">
                                        <FiUsers className="h-5 w-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Engagement</p>
                                        <p className="text-xl font-bold text-gray-800">78%</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Table Container */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="p-4 bg-gray-50 border-b border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-800">Subscriber List</h3>
                            </div>
                            {/* <div className="overflow-x-auto">
                                <Table
                                    columns={columnss}
                                    data={newsletterData}
                                    pagination={pagination}
                                    onPageChange={(page) => setCurrentPage(page)}
                                    currentPage={currentPage}
                                    itemsPerPage={pagination.itemsPerPage}
                                />
                            </div> */}
                            <div className="min-h-screen">
                                {newsletterData && newsletterData.length > 0 ? (
                                    <div className="overflow-hidden">
                                        <Table
                                            columns={columns}
                                            data={newsletterData}
                                            // pagination={pagination}
                                            // onPageChange={(page) => setCurrentPage(page)}
                                            // currentPage={currentPage}
                                            // itemsPerPage={pagination.itemsPerPage}
                                        />
                                    </div>
                                ) : (
                                    <div className="p-6 flex flex-col justify-center items-center pt-40 text-center">
                                        <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
                                            <FiSearch className="text-gray-400 text-3xl" />
                                        </div>
                                        <h3 className="text-2xl font-semibold text-gray-800 mb-2">No Subscribers found</h3>
                                        <p className="text-gray-500 text-lg">Try adjusting your filters or check back later</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </section>



        </section>
    )
}

export default Marketing
