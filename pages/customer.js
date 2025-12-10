import React, { useMemo, useState, useEffect } from 'react'
import Table, { indexID } from '@/components/table'
import { Api } from '@/services/service';
import { useRouter } from 'next/router'
import moment from 'moment';
import { RxCrossCircled } from 'react-icons/rx'
import isAuth from '@/components/isAuth';
import { FiFilter, FiSearch, FiCalendar, FiMail, FiPhone, FiUser, FiX } from 'react-icons/fi'
import { RxCross2 } from "react-icons/rx";
import Swal from "sweetalert2";

function customer(props) {
    const router = useRouter()
    const [customerData, setCustomerData] = useState([]);
    const [viewPopup, setviewPopup] = useState(false)
    const [popupData, setPopupData] = useState({});
    const [pagination, setPagination] = useState({
        totalPages: 1,
        currentPage: 1,
        itemsPerPage: 10,
    });
    const [currentPage, setCurrentPage] = useState(1);
    console.log(popupData)
    const [allOrdersData, setAllOrdersData] = useState({});

    useEffect(() => {
        getuserlist(currentPage)
    }, [currentPage])


    const getuserlist = async (page = 1, limit = 8) => {
        props.loader(true);
        Api("get", `getuserlist/USER?page=${page}&limit=${limit}`, "", router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setCustomerData(res.data);
                setPagination(res?.pagination);
                setCurrentPage(res?.pagination?.currentPage);
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    };

    const deleteCustomer = (_id) => {
        Swal.fire({
            title: "Are you sure?",
            text: "You want to proceed with the deletion? change this to You want to proceed with the delete?",
            icon: "warning",
            showCancelButton: true,
            cancelButtonColor: "#d33",
            confirmButtonText: "Delete"
        })
            .then(function (result) {
                if (result.isConfirmed) {

                    const data = {
                        _id,
                    };

                    props.loader(true);
                    Api("delete", `deleteCustomer/${_id}`, data, router).then(
                        (res) => {
                            console.log("res================>", res.data?.meaasge);
                            props.loader(false);

                            if (res?.status) {
                                getuserlist(currentPage)
                                props.toaster({ type: "success", message: res.data?.meaasge });
                            } else {
                                console.log(res?.data?.message);
                                props.toaster({ type: "error", message: res?.data?.meaasge });
                            }
                        },
                        (err) => {
                            props.loader(false);
                            console.log(err);
                            props.toaster({ type: "error", message: err?.data?.meaasge });
                            props.toaster({ type: "error", message: err?.meaasge });
                        }
                    );

                } else if (result.isDenied) {
                    // setFullUserDetail({})
                }
            });
    };

    const getOrdersById = async (id) => {
        props.loader(true);
        Api("get", `getOrdersById/${id}`, '', router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res?.status) {
                    setAllOrdersData(res?.data?.orders[0])
                }
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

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
            <div className=" p-4  flex items-center  justify-center gap-5">
                <button className="h-[38px] w-[93px] bg-[#00000020] text-black text-base	font-normal rounded-[8px]" onClick={() => {
                    setviewPopup(true)
                    setPopupData(row.original)
                    getOrdersById(row.original._id)
                }}>See</button>
                {/* <button className="h-[38px] w-[93px] bg-[#00000020] text-black text-base	font-normal rounded-[8px]" onClick={() => deleteCustomer(row.original._id)}>Delete</button> */}
            </div>
        );
    };

    const columns = useMemo(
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

    return (
        <section className=" w-full h-full bg-transparent md:pt-5 pt-2 pb-5 pl-5 pr-5">
            <p className="text-white font-bold  md:text-[32px] text-2xl md:pb-0 pb-3">Customers</p>

            <section className='px-5 pt-5 md:pb-32 pb-28 bg-white h-full rounded-[12px] overflow-scroll md:mt-9 mt-5'>
                {/* shadow-2xl  */}
                {/* <div className='bg-white border border-custom-lightGrayColor w-full md:h-[70px] rounded-[10px] md:py-0 py-5'>
                    <div className='md:grid md:grid-cols-10 grid-cols-1 w-full h-full '>
                        <div className='flex md:justify-center justify-start items-center md:border-r md:border-r-custom-lightGrayColor md:px-0 px-5'>
                            <img className='w-[20px] h-[23px]' src='/filterImg.png' />
                        </div>
                        <div className='flex md:justify-center justify-start items-center md:border-r md:border-r-custom-lightGrayColor md:px-0 px-5 md:pt-0 pt-5 md:pb-0 pb-3'>
                            <p className='text-custom-black text-sm	font-bold'>Filter By</p>
                        </div>
                        <div className='col-span-8 flex justify-start items-center '>
                            <input className='px-5' type='date' placeholder='Date' />
                        </div>
                    </div>
                </div> */}

                {viewPopup && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                        <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
                            {/* Close Button */}
                            <button
                                className="absolute top-4 right-4 w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-all duration-200 z-10"
                                onClick={() => setviewPopup(false)}
                            >
                                <RxCross2 className="text-gray-600 text-lg" />
                            </button>

                            {/* Modal Content */}
                            <div className="p-6 md:p-8">
                                {/* User Profile Section */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                                    {/* Profile Image */}
                                    {/* <div className="flex justify-center md:justify-start">
                                        <div className="relative">
                                            <img
                                                src="/image-3.png"
                                                className="w-20 h-20 rounded-xl object-cover border-4 border-gradient-to-br from-[#0D34BF] to-[#1e40af] shadow-lg"
                                                alt="User Profile"
                                            />
                                            <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full border-2 border-white flex items-center justify-center">
                                                <div className="w-2 h-2 bg-white rounded-full"></div>
                                            </div>
                                        </div>
                                    </div> */}

                                    <div className="flex justify-center md:justify-start">
                                        <div className="w-20 h-20 rounded-full bg-custom-red flex justify-center items-center text-white text-2xl font-bold">
                                            {popupData?.username?.charAt(0).toUpperCase()}
                                        </div>
                                    </div>

                                    {/* User Info */}
                                    <div className="col-span-2 space-y-3 mt-4 md:mt-0">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">
                                                {popupData.username || 'N/A'}
                                            </h3>
                                            <div className="flex items-center space-x-2 text-gray-600 mb-2">
                                                <FiMail className="text-sm" />
                                                <p className="text-sm font-medium">
                                                    {popupData?.email || 'N/A'}
                                                </p>
                                            </div>
                                            <div className="flex items-center space-x-2 text-gray-600">
                                                <FiPhone className="text-sm" />
                                                <p className="text-sm font-medium">
                                                    {popupData.number || 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Stats Section */}
                                <div className="mt-8 space-y-4">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Order Statistics</h4>

                                    {/* Total Orders */}
                                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-[#0D34BF] to-[#1e40af] rounded-lg flex items-center justify-center">
                                                    <FiSearch className="text-white text-sm" />
                                                </div>
                                                <span className="text-gray-700 font-medium">Total Orders</span>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-bold text-[#0D34BF]">{allOrdersData?.productCount}</p>
                                                <p className="text-xs text-gray-500">orders</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Total Earnings */}
                                    <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl p-4 border border-emerald-100">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                                                    <span className="text-white text-sm font-bold">$</span>
                                                </div>
                                                <span className="text-gray-700 font-medium">Total Earnings</span>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-bold text-emerald-600">${allOrdersData?.totalMainTotal}</p>
                                                <p className="text-xs text-gray-500">revenue</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons (commented out in original, keeping as reference) */}
                                {/* 
                                                <div className="mt-8 grid grid-cols-2 gap-4">
                                                    <button className="px-6 py-3 bg-gradient-to-r from-[#0D34BF] to-[#1e40af] text-white font-bold rounded-xl hover:from-[#0a2a9f] hover:to-[#1d3dab] transition-all duration-200 shadow-md hover:shadow-lg">
                                                        Verify
                                                    </button>
                                                    <button className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-md hover:shadow-lg">
                                                        Suspend
                                                    </button>
                                                </div>
                                                */}
                            </div>
                        </div>
                    </div>
                )}

                <div className=''>
                    <Table columns={columns} data={customerData}
                        pagination={pagination}
                        onPageChange={(page) => setCurrentPage(page)}
                        currentPage={currentPage}
                        itemsPerPage={pagination.itemsPerPage}
                    />
                </div>
            </section>
        </section>
    )
}

export default isAuth(customer)
