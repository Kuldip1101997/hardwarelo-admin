import React, { useMemo, useState, useEffect } from 'react'
import Table, { indexID } from '@/components/table'
import isAuth from '@/components/isAuth';
import { Api } from '@/services/service';
import { useRouter } from 'next/router'
import moment from 'moment';
import { Drawer, Typography, IconButton, Button } from '@mui/material';
import { IoAddSharp, IoCloseCircleOutline, IoList, IoRemoveSharp } from "react-icons/io5";
import { FiFilter, FiSearch, FiCalendar, FiMail, FiPhone, FiUser, FiX } from 'react-icons/fi'
import Swal from "sweetalert2";

function Orders(props) {
    const router = useRouter()
    const [userRquestList, setUserRquestList] = useState([]);
    const [viewPopup, setviewPopup] = useState(false)
    const [popupData, setPopupData] = useState({});
    const [openCart, setOpenCart] = useState(false)
    const [CartItem, setCartItem] = useState(0);
    const [cartData, setCartData] = useState({})
    const [tab, setTab] = useState('Orders')
    const [statusList, setStatusList] = useState("")
    const [statusId, setStatusId] = useState("")
    const [selectedDate, setSelectedDate] = useState('');
    const [pagination, setPagination] = useState({
        totalPages: 1,
        currentPage: 1,
        itemsPerPage: 10,
    });

    const [currentPage, setCurrentPage] = useState(1);
    const closeDrawer = async () => {
        setOpenCart(false);
        setCartData({})
    }

    useEffect(() => {
        console.log(cartData)
    }, [])

    useEffect(() => {
        getOrderBySeller(null || selectedDate, currentPage)
    }, [tab, currentPage, selectedDate])

    const getOrderBySeller = async (selectedDate, page = 1, limit = 10) => {
        props.loader(true);
        const data = {}

        if (selectedDate) {
            data.curDate = moment(new Date(selectedDate)).format();
        }

        Api("post", `getOrderBySeller?page=${page}&limit=${limit}&type=${tab}`, data, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setUserRquestList(res.data);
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

    const handleReset = () => {
        setSelectedDate('');
        getOrderBySeller(null, currentPage)
    };

    const updateProductRequest = async (e) => {
        e.preventDefault();

        let data = {
            status: statusList,
        }

        props.loader(true);
        Api("post", `updateProductRequest/${statusId}`, data, router).then(
            (res) => {
                props.loader(false);
                if (res.status) {
                    setOpenCart(false);
                    setStatusList("")
                    getOrderBySeller()

                    props.toaster({ type: "success", message: res.data?.message });
                }
                else {
                    props.toaster({ type: "error", message: res?.data?.message });
                }
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const deleteOrders = (_id) => {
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
                    Api("delete", `deleteOrders/${_id}`, data, router).then(
                        (res) => {
                            console.log("res================>", res.data?.meaasge);
                            props.loader(false);

                            if (res?.status) {
                                getOrderBySeller(null || selectedDate, currentPage)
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

    function date({ value, row }) {
        // console.log(row?.original?.user?.createdAt)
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

    function paymentMethod({ value }) {
        return (
            < div>
                <p className='text-custom-black text-base font-normal text-center'>{value}</p>
            </div>
        )
    }

    function status({ value }) {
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
                    setOpenCart(true)
                    setCartData(row.original)
                    setStatusId(row?.original?._id)
                }}>See</button>

                {/* <button className="h-[38px] w-[93px] bg-[#00000020] text-black text-base	font-normal rounded-[8px]" onClick={() => deleteOrders(row.original._id)}>Delete</button> */}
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
                accessor: 'user.username',
                Cell: name
            },
            {
                Header: "E-mail",
                accessor: 'user.email',
                Cell: email
            },
            {
                Header: "DATE",
                accessor: 'createdAt',
                Cell: date
            },
            {
                Header: "Mobile",
                accessor: 'user.number',
                Cell: mobile
            },
            {
                Header: "Payment Method",
                accessor: 'payment_type',
                Cell: paymentMethod
            },
            {
                Header: "Status",
                accessor: 'status',
                Cell: status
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
            <p className="text-white font-bold  md:text-[32px] text-2xl md:pb-0 pb-3">Orders</p>

            <section className='px-5 pt-5 md:pb-32 pb-28 bg-white h-full rounded-[12px] overflow-scroll md:mt-9 mt-5'>
                {/* shadow-2xl  */}

                <div className='md:flex justify-between items-center w-full'>
                    <div className='gap-5 flex'>
                        <button className={`md:h-[50px] h-[40px] md:w-[188px] w-full rounded-[5px] md:text-xl text-base font-normal ${tab === 'Orders' ? 'bg-custom-red text-white' : 'bg-white border-2 text-custom-red border-custom-red'}`} onClick={() => {
                            setTab('Orders');
                        }}>All Orders</button>
                        <button className={`md:h-[50px] h-[40px] md:w-[188px] w-full rounded-[5px] md:text-xl text-base font-normal ${tab === 'SELLER' ? 'bg-custom-red text-white' : 'bg-white border-2 text-custom-red border-custom-red'}`} onClick={() => {
                            setTab('SELLER');
                        }}>Seller Orders</button>
                    </div>

                    <div className="bg-white border border-custom-lightGrayColor rounded-[10px] md:h-[55px] p-4 px-3 md:p-0 md:w-[706px] mt-5 md:mt-0">
                        <div className="flex flex-col md:flex-row items-center justify-between w-full h-full space-y-4 md:space-y-0 md:space-x-4">

                            {/* Icon and Text (only on md and up) */}
                            <div className="hidden md:flex items-center space-x-2 border-r border-custom-lightGrayColor pr-4 ps-4">
                                <img className="w-[20px] h-[23px]" src="/filterImg.png" alt="Filter Icon" />
                                <p className="text-custom-black text-sm font-bold">Filter By</p>
                            </div>

                            {/* Date Picker */}
                            <div className="relative w-full md:max-w-xs">
                                <FiCalendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-900" />
                                <input
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300 transition-all"
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                />
                            </div>

                            {/* Reset Button */}
                            <button
                                onClick={handleReset}
                                className="flex items-center px-4 py-2 bg-gray-100 text-gray-800 rounded-lg font-medium hover:bg-gray-200 transition-all mr-3"
                            >
                                <FiX className="mr-2" size={18} />
                                Reset Filters
                            </button>
                        </div>
                    </div>

                </div>

                <Drawer className='' open={openCart} onClose={closeDrawer} anchor={'right'}>
                    <div className='w-[310px] relative'>
                        <div className='w-full p-5'>
                            <div className='!z-50 top-0 w-full border-b border-[#00000050]'>
                                <div className='flex justify-between items-center pb-5 w-full'>
                                    <p className='text-black text-base font-normal'></p>
                                    {/* Items • {CartItem} */}
                                    <IoCloseCircleOutline className='text-black w-5 h-5 cursor-pointer' onClick={closeDrawer} />
                                </div>
                            </div>

                            {cartData?.productDetail?.map((item, i) => (
                                <div className="w-full  cursor-pointer" key={i} onClick={() => { router.push(`/orders-details/${cartData?._id}?product_id=${cartData?.productDetail[0]?._id}`) }}>
                                    <div className='grid grid-cols-4 w-full gap-2 py-5'>

                                        <div className='flex justify-center items-center cur'>
                                            <img className='w-[50px] h-[50px] object-contain' src={item?.image[0]} />
                                        </div>
                                        <div className='col-span-2 w-full'>
                                            <p className='text-black text-xs font-normal'>{item?.product?.name}</p>
                                            {item?.color && <div className="flex justify-start items-center gap-1">
                                                <p className='text-[#1A1A1A70] text-xs font-normal mr-2'>Colour:</p>
                                                <p className='md:w-[10px] w-[10px] md:h-[10px] h-[10px] rounded-full flex justify-center items-center border border-black' style={{ background: item?.color }}></p>
                                            </div>}
                                            <div className="flex justify-start items-center gap-1">
                                                <p className='text-[#1A1A1A70] text-xs font-normal mr-2'>Quantaty:</p>
                                                <p className='text-black text-base font-normal'>{item?.qty}</p>
                                            </div>
                                        </div>
                                        <div className='flex flex-col justify-start items-end'>
                                            <p className='text-black text-xs font-normal pt-5'>₹{item?.total || item?.price}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}


                            <div className='mt-5 !z-50 fixed bottom-0  flex flex-col justify-start'>

                                <form className='flex flex-col justify-start items-start' onSubmit={updateProductRequest}>
                                    <p className='text-custom-blue text-sm font-semibold NunitoSans pb-1'>Delivery Status</p>
                                    <div className='w-full flex gap-2'>
                                        <div className=' bg-white border border-custom-offWhite h-[40px]  w-full rounded text-sm font-normal text-black NunitoSans'>
                                            <select
                                                value={statusList || cartData.status}
                                                onChange={(newValue) => {
                                                    setStatusList(newValue.target.value)
                                                }}
                                                required
                                                className='bg-transparent w-full  h-[40px] pr-5 outline-none text-custom-darkGrayColor !text-base font-light' placeholder='Select One' >
                                                <option value='' className='p-5'>Select Status</option>
                                                <option value='Pending' className='p-5'>Pending</option>
                                                <option value='In Proccesing' className='p-5'>In Proccesing</option>
                                                <option value='Out For Delivery' className='p-5'>Out For Delivery</option>
                                                <option value='Delivered' className='p-5'>Delivered</option>
                                                <option value='Cancelled' className='p-5'>Cancelled</option>
                                            </select>
                                        </div>
                                        <button className='bg-custom-red  w-32  h-[40px] rounded-[10px]  NunitoSans text-white text-base font-bold' type="submit">Update</button>
                                    </div>

                                </form>

                                <div className="flex justify-start items-center gap-1 mt-2">
                                    <p className='text-black text-xs font-normal mr-2'>Delivery Fee:</p>
                                    <p className='text-black text-sm font-normal'>{cartData?.delivery_fee}</p>
                                </div>
                                <div className="flex justify-start items-center gap-1 mt-2">
                                    <p className='text-black text-xs font-normal mr-2'>GST Request:</p>
                                    <p className='text-black text-sm font-normal'>{cartData?.gst_request}</p>
                                </div>
                                {cartData?.gst_request && <div className="flex justify-start items-center gap-1 ">
                                    <p className='text-black text-xs font-normal mr-2'>Legal Name</p>
                                    <p className='text-black text-sm font-normal'>{cartData?.legal_name}</p>
                                </div>}
                                {cartData?.gst_request && <div className="flex justify-start items-center gap-1 ">
                                    <p className='text-black text-xs font-normal mr-2'>GST Number</p>
                                    <p className='text-black text-sm font-normal'>{cartData?.gst_number}</p>
                                </div>}
                                <button className='bg-black !w-[270px] h-[50px] rounded-[60px] text-white text-lg font-bold flex justify-center items-center mb-5 mt-5' >₹{cartData?.total}</button>
                            </div>

                        </div>

                    </div>
                </Drawer>

                <div className=" min-h-screen">
                    {userRquestList && userRquestList.length > 0 ? (
                        <div className="overflow-hidden">
                            <Table
                                columns={columns}
                                data={userRquestList}
                                pagination={pagination}
                                onPageChange={(page) => setCurrentPage(page)}
                                currentPage={currentPage}
                                itemsPerPage={pagination.itemsPerPage}
                            />
                        </div>
                    ) : (
                        <div className="p-6 flex flex-col justify-center items-center pt-40 text-center">
                            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
                                <FiSearch className="text-gray-400 text-3xl" />
                            </div>
                            <h3 className="text-2xl font-semibold text-gray-800 mb-2">No Orders found</h3>
                            <p className="text-gray-500 text-lg">Try adjusting your filters or check back later</p>
                        </div>
                    )}
                </div>
            </section>
        </section>
    )
}

export default isAuth(Orders)
