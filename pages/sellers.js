import React, { useMemo, useState, useEffect } from 'react'
import Table, { indexID } from '@/components/table'
import { Api } from '@/services/service';
import { useRouter } from 'next/router'
import moment from 'moment';
import Dialog from "@mui/material/Dialog";
import { IoCloseCircleOutline } from "react-icons/io5";
import Avatar from "@mui/material/Avatar";
import { Swiper, SwiperSlide, useSwiper } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';
import { Navigation } from 'swiper/modules';
import isAuth from '@/components/isAuth';
import { FiFilter, FiSearch, FiCalendar, FiMail, FiPhone, FiUser, FiX } from 'react-icons/fi'

function Sellers(props) {
    const router = useRouter()
    const [sellersData, setSellersData] = useState([]);
    const [viewPopup, setviewPopup] = useState(false)
    const [popupData, setPopupData] = useState({});
    const [driverdata, setdriverdata] = useState([]);
    const [currentIndex, setCuurentIndex] = useState(0)
    const [pagination, setPagination] = useState({
        totalPages: 1,
        currentPage: 1,
        itemsPerPage: 10,
    });
    const [currentPage, setCurrentPage] = useState(1);
    useEffect(() => {
        getuserlist(currentPage)
    }, [currentPage])

    const handleClose = () => {
        setviewPopup(false);
        setPopupData({})
        setdriverdata([])
    };

    const getuserlist = async (page = 1, limit = 8) => {
        props.loader(true);
        Api("get", `getSellerList?page=${page}&limit=${limit}`, "", router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setSellersData(res.data);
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

    const updateStatus = async (id, verification) => {
        props.loader(true);
        Api("post", 'updateStore', { id, verification }, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                getuserlist()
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

    function status({ value }) {
        return (
            < div>
                <p className='text-custom-black text-base font-normal text-center'>Status</p>
            </div>
        )
    }

    const info = ({ value, row }) => {
        //console.log(row.original._id)
        return (
            <div className=" p-4  flex items-center  justify-center">
                <button className="h-[38px] w-[93px] bg-custom-red text-white text-base	font-normal rounded-[8px]"
                    onClick={() => {
                        setviewPopup(true)
                        setPopupData(row.original)
                        setdriverdata([
                            {
                                img: row.original?.store?.identity
                            },
                            {
                                img: row.original?.store?.kbis
                            }
                        ])
                    }}
                >See</button>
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
            // {
            //     Header: "Status",
            //     accessor: 'status',
            //     Cell: status
            // },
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
            <p className="text-white font-bold  md:text-[32px] text-2xl md:pb-0 pb-3">Sellers</p>

            <section className='px-2 pt-5 md:pb-32 pb-28 bg-white h-full rounded-[12px] overflow-scroll md:mt-9 mt-5'>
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
                    <Dialog open={viewPopup} onClose={handleClose} maxWidth='md'>
                        <div className="p-6 bg-white relative overflow-hidden">
                            <IoCloseCircleOutline
                                className="text-gray-500 hover:text-gray-700 h-8 w-8 absolute right-3 top-3 cursor-pointer transition-colors"
                                onClick={handleClose}
                            />

                            {/* Header Section */}
                            <div className="border-b border-gray-200 pb-6 mb-6">
                                <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                                    {/* User Info */}
                                    <div className="flex flex-row items-start gap-4">
                                        <Avatar
                                            sx={{ width: 64, height: 64 }}
                                            className="shadow-sm"
                                        />
                                        <div className="flex flex-col">
                                            <h3 className="text-lg font-semibold text-gray-900">{popupData?.username}</h3>
                                            <p className="text-sm text-gray-600 mt-1">{popupData?.email}</p>
                                            <p className="text-sm text-gray-600 mt-1">{popupData?.number}</p>
                                        </div>
                                    </div>

                                    {/* Stats Section */}
                                    <div className="bg-gray-50 rounded-lg p-4 min-w-[280px]">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-gray-900">80</p>
                                                <p className="text-sm text-gray-600">Total Orders</p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-gray-900">$150</p>
                                                <p className="text-sm text-gray-600">Total Earning</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Documents Section */}
                            <div className="mb-8">
                                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                                    Uploaded Documents
                                </h4>

                                <Swiper
                                    navigation={true}
                                    modules={[Navigation]}
                                    className="mySwiper w-full max-w-4xl"
                                    onRealIndexChange={(newindex) => setCuurentIndex(newindex.activeIndex)}
                                    onSlideChange={() => console.log('slide change')}
                                    onSwiper={(swiper) => console.log(swiper)}
                                >
                                    {driverdata?.map((item, i) => (
                                        <SwiperSlide key={i}>
                                            <div className="w-full flex justify-center p-4">
                                                <div className="w-80 h-64 relative rounded-lg overflow-hidden shadow-md">
                                                    <img
                                                        src={item?.img}
                                                        alt="Document"
                                                        className="rounded-lg w-full h-full object-cover"
                                                    />
                                                </div>
                                            </div>
                                        </SwiperSlide>
                                    ))}
                                </Swiper>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row justify-center gap-4">
                                {popupData?.store?.verification !== 'Verified' && (
                                    <button
                                        className='text-white text-base font-semibold px-8 py-3 rounded-lg transition-all duration-200 hover:shadow-lg active:scale-95'
                                        style={{ backgroundColor: '#0D34BF' }}
                                        onClick={() => {
                                            updateStatus(popupData?.store._id, "Verified");
                                        }}
                                    >
                                        Verify Account
                                    </button>
                                )}
                                {popupData?.store?.verification !== 'Suspend' && (
                                    <button
                                        className='text-white text-base font-semibold px-8 py-3 rounded-lg bg-red-500 hover:bg-red-600 transition-all duration-200 hover:shadow-lg active:scale-95'
                                        onClick={() => {
                                            updateStatus(popupData?.store._id, "Suspend");
                                        }}
                                    >
                                        Suspend Account
                                    </button>
                                )}
                            </div>
                        </div>
                    </Dialog>
                )}

                <div className="min-h-screen">
                    {sellersData && sellersData.length > 0 ? (
                        <div className="overflow-hidden">
                            <Table
                                columns={columns}
                                data={sellersData}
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
                            <h3 className="text-2xl font-semibold text-gray-800 mb-2">No Sellers found</h3>
                            <p className="text-gray-500 text-lg">Try adjusting your filters or check back later</p>
                        </div>
                    )}
                </div>

            </section>
        </section>
    )
}

export default isAuth(Sellers)
