import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/router'
import { Api } from '@/services/service';
import Table from '@/components/table';
import { FiEdit } from "react-icons/fi";
import { RiDeleteBinLine } from "react-icons/ri";
import moment from 'moment';
import Swal from "sweetalert2";
import SelectSearch from 'react-select-search';
import 'react-select-search/style.css'

function Coupon(props) {
    const router = useRouter()
    const [showCoupon, setShowCoupon] = useState(false);
    const [addCoupon, setAddCoupon] = useState({
        coupon_type: "Select One",
        coupon_code: "",
        product_name: [],
        category: [],
        minimum_shopping: "",
        maximum_discount_amount: "",
        date: "",
        Discount: "",
        discount_type: "Percentage",
        Visibility: true,
        status: true,
    });
    const [couponData, setCouponData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [options, setOptions] = useState([]);
    const [selectedValue, setSelectedValue] = useState("");
    const [productList, setProductList] = useState([]);

    useEffect(() => {
        getCoupon();
        getCategory();
        getProduct();
    }, [])

    const handleChange = (value) => {
        console.log("Selected Value:", value);
        console.log("Selected Value:", addCoupon?.category);
        // setAddCoupon({ ...addCoupon, category: value })

        if (addCoupon?.category?.includes(value)) {
            const d = addCoupon?.category.filter(f => f !== value)
            // console.log(d)
            setAddCoupon({ ...addCoupon, category: d })
        } else {
            let d = addCoupon?.category || []
            setAddCoupon({ ...addCoupon, category: [...d, value] })
        }
    };

    const handleChange1 = (value) => {
        console.log("Selected Value:", value);
        console.log("Selected Value:", addCoupon?.product_name);

        // setAddCoupon({ ...addCoupon, product_name: value })

        if (addCoupon?.product_name?.includes(value)) {
            const d = addCoupon?.product_name.filter(f => f !== value)
            // console.log(d)
            setAddCoupon({ ...addCoupon, product_name: d })
        } else {
            let d = addCoupon?.product_name || []
            setAddCoupon({ ...addCoupon, product_name: [...d, value] })
        }
    };

    const getProduct = async () => {
        props.loader(true);
        Api("get", 'getProduct', '', router).then(
            (res) => {
                props.loader(false);

                const formattedOptions = res.data.map((item) => ({
                    name: item.name,
                    value: item._id
                }));
                setProductList(formattedOptions);
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }


    const getCoupon = async () => {
        props.loader(true);
        Api("get", 'getCoupon', '', router).then(
            (res) => {
                props.loader(false);
                setCouponData(res.data)
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const getCategory = async () => {
        props.loader(true);
        Api("get", 'getCategory', '', router).then(
            (res) => {
                props.loader(false);
                // setCategoryData(res?.data)
                // res?.data?.forEach((element, i) => {
                //     element.value = element._id;
                //     element.label = element.name;

                //     if (res.data.length === i + 1) {
                //         setCategoryData(res?.data)
                //     }
                // });

                const formattedOptions = res.data.map((item) => ({
                    name: item.name,
                    value: item._id
                }));
                setOptions(formattedOptions);
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const getCouponById = async (id) => {
        props.loader(true);
        Api("get", `getCouponById/${id}`, '', router).then(
            (res) => {
                props.loader(false);
                setAddCoupon({
                    coupon_type: res?.data?.coupon_type,
                    coupon_code: res?.data?.coupon_code,
                    product_name: res?.data?.product_name,
                    category: res?.data?.category,
                    minimum_shopping: res?.data?.minimum_shopping,
                    maximum_discount_amount: res?.data?.maximum_discount_amount,
                    date: moment(res?.data?.date).format('YYYY-MM-DD'),
                    Discount: res?.data?.Discount,
                    discount_type: res?.data?.discount_type,
                    Visibility: res?.data?.Visibility,
                    status: res?.data?.status,
                    _id: res?.data?._id,
                })


                // setSelectedValue(res?.data?.category)
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const createCoupon = async (e) => {
        e.preventDefault();
        // if (selectedValue === "") {
        //     props.toaster({ type: "error", message: "Select category name is required" });
        //     return
        // }

        if (addCoupon.Discount > 100 && addCoupon.discount_type === 'Percentage') {
            props.toaster({ type: "error", message: 'Percentage cannot be more than 100' });
            return
        }

        let data = {
            coupon_type: addCoupon?.coupon_type,
            coupon_code: addCoupon?.coupon_code,
            date: addCoupon?.date,
            Discount: addCoupon?.Discount,
            discount_type: addCoupon?.discount_type,
            Visibility: addCoupon?.Visibility,
            status: addCoupon?.status,
        }
        if (addCoupon?.coupon_type === 'For Products') {
            if (!addCoupon?.product_name || addCoupon?.product_name && addCoupon?.product_name?.length === 0) {
                props.toaster({ type: "error", message: 'Product name is required' });
                return
            }
            data.product_name = addCoupon?.product_name;
        }
        if (addCoupon?.coupon_type === 'For Categories') {
            if (!addCoupon?.category || addCoupon?.category && addCoupon?.category?.length === 0) {
                props.toaster({ type: "error", message: 'Category name is required' });
                return
            }
            data.category = addCoupon?.category;
        }
        if (addCoupon?.coupon_type === 'For Total Orders') {
            data.minimum_shopping = addCoupon?.minimum_shopping;
            data.maximum_discount_amount = addCoupon?.maximum_discount_amount;
        }
        if (addCoupon?.coupon_type === 'Single Use Coupon') {
            data.minimum_shopping = addCoupon?.minimum_shopping;
            data.maximum_discount_amount = addCoupon?.maximum_discount_amount;
        }
        props.loader(true);
        Api("post", 'createCoupon', data, router).then(
            (res) => {
                props.loader(false);
                if (res.status) {
                    setAddCoupon({
                        coupon_type: "Select One",
                        coupon_code: "",
                        product_name: [],
                        category: [],
                        minimum_shopping: "",
                        maximum_discount_amount: "",
                        date: "",
                        Discount: "",
                        discount_type: "Percentage",
                        Visibility: true,
                        status: true,
                    })
                    setShowCoupon(false)
                    getCoupon()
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

    const updateCoupon = async (e) => {
        e.preventDefault();
        // if (selectedValue === "") {
        //     props.toaster({ type: "error", message: "Select category name is required" });
        //     return
        // }

        if (addCoupon.Discount > 100 && addCoupon.discount_type === 'Percentage') {
            props.toaster({ type: "error", message: 'Percentage cannot be more than 100' });
            return
        }

        let data = {
            coupon_type: addCoupon?.coupon_type,
            coupon_code: addCoupon?.coupon_code,
            date: addCoupon?.date,
            Discount: addCoupon?.Discount,
            discount_type: addCoupon?.discount_type,
            Visibility: addCoupon?.Visibility,
            status: addCoupon?.status,
            id: addCoupon._id,
        }

        if (addCoupon?.coupon_type === 'For Products') {
            if (!addCoupon?.product_name || addCoupon?.product_name && addCoupon?.product_name?.length === 0) {
                props.toaster({ type: "error", message: 'Product name is required' });
                return
            }
            data.product_name = addCoupon?.product_name;
        }
        if (addCoupon?.coupon_type === 'For Categories') {
            if (!addCoupon?.category || addCoupon?.category && addCoupon?.category?.length === 0) {
                props.toaster({ type: "error", message: 'Category name is required' });
                return
            }
            data.category = addCoupon?.category;
        }
        if (addCoupon?.coupon_type === 'For Total Orders') {
            data.minimum_shopping = addCoupon?.minimum_shopping;
            data.maximum_discount_amount = addCoupon?.maximum_discount_amount;
        }
        if (addCoupon?.coupon_type === 'Single Use Coupon') {
            data.minimum_shopping = addCoupon?.minimum_shopping;
            data.maximum_discount_amount = addCoupon?.maximum_discount_amount;
        }
        props.loader(true);
        Api("post", 'updateCoupon', data, router).then(
            (res) => {
                props.loader(false);
                if (res.status) {
                    setAddCoupon({
                        coupon_type: "Select One",
                        coupon_code: "",
                        product_name: [],
                        category: [],
                        minimum_shopping: "",
                        maximum_discount_amount: "",
                        date: "",
                        Discount: "",
                        discount_type: "Percentage",
                        Visibility: true,
                        status: true,
                    })
                    setShowCoupon(false)
                    getCoupon()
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

    const deleteCoupon = (_id) => {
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
                    Api("delete", `deleteCoupon/${_id}`, data, router).then(
                        (res) => {
                            props.loader(false);

                            if (res?.status) {
                                getCoupon()
                                props.toaster({ type: "success", message: res.data?.meaasge });
                            } else {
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

    const couponCode = ({ value, row }) => {
        return (
            <div className="p-4 flex items-center justify-center">
                <p className="text-black text-base font-normal">{value}</p>
            </div>
        );
    };

    const date = ({ value, row }) => {
        console.log(row?.original?.date)
        return (
            <div className="p-4 flex flex-col items-center justify-center">
                <p className="text-black text-base font-normal">{moment(row?.original?.date).format('DD-MM-YYYY')}</p>
                {/* , HH:mm:ss a */}
            </div>
        );
    };

    const discount = ({ row, value }) => {
        return (
            <div className="p-4 flex flex-col items-center justify-center">
                <p className="text-black text-base font-normal">{value}</p>
            </div>
        );
    };

    const visibility = ({ value, row }) => {
        return (
            <div className="p-4 flex flex-col items-center justify-center">
                {row?.original?.Visibility === true && <p className="text-green-500 text-base font-normal">Yes</p>}
                {row?.original?.Visibility === false && <p className="text-red-500 text-base font-normal">No</p>}
            </div>
        );
    };

    const status = ({ value, row }) => {
        return (
            <div className="p-4 flex flex-col items-center justify-center">
                {row?.original?.status === true && <p className=" text-green-500 text-base font-normal">Yes</p>}
                {row?.original?.status === false && <p className="text-red-500 text-base font-normal">No</p>}
            </div>
        );
    };

    const actionHandler = ({ value, row }) => {
        return (
            <div className="bg-custom-offWhiteColor flex items-center  justify-evenly  border border-custom-offWhite rounded-[10px] mr-[10px]">
                <div className="py-[10px] w-[50%] items-center flex justify-center"
                    onClick={() => { setShowCoupon(true); getCouponById(row?.original?._id); }}
                >
                    <FiEdit className="text-[22px]  " />
                </div>
                <div className="py-[10px] border-l-[1px] border-custom-offWhite w-[50%] items-center flex justify-center">
                    <RiDeleteBinLine className="text-[red] text-[24px]" onClick={() => deleteCoupon(row.original._id)} />
                </div>
            </div>
        );
    };

    const columns = useMemo(
        () => [
            {
                Header: "Coupon Code",
                accessor: "coupon_code",
                Cell: couponCode,
            },
            {
                Header: "Date",
                accessor: "date",
                Cell: date,
            },
            {
                Header: "Discount",
                accessor: "Discount",
                Cell: discount,
            },
            {
                Header: "Visibility",
                accessor: "Visibility",
                Cell: visibility,
            },
            {
                Header: "Status",
                accessor: "status",
                Cell: status,
            },
            {
                Header: "ACTION",
                Cell: actionHandler,
            },
        ],
        []
    );

    return (
        <section className=" w-full h-full bg-transparent md:pt-5 pt-2 pb-5 pl-5 pr-5">
            <p className="text-white font-bold  md:text-[32px] text-2xl md:pb-0 pb-3">Coupon</p>

            <section className='bg-white h-full w-full overflow-scroll no-scrollbar md:mt-9 mt-5 md:pb-40 pb-32 px-5 pt-5'>
                <p className='text-custom-gray text-base font-semibold'>All Coupon</p>

                {!showCoupon && (<div className="pt-5 flex justify-end items-end">
                    <button className="bg-custom-red text-white md:h-[50px] h-[40px] rounded-[5px] w-[130px] text-xs font-bold" onClick={() => setShowCoupon(true)}>ADD Coupon</button>
                </div>)}

                {showCoupon && (<form className="pt-5 flex flex-col" onSubmit={addCoupon._id ? updateCoupon : createCoupon}>
                    <div className="md:flex flex-col justify-center items-center">

                        <div className='flex flex-col justify-start items-start'>
                            <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Coupon Type</p>
                            <div className='px-3 bg-white border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded text-sm font-normal text-black NunitoSans'>
                                <select
                                    value={addCoupon.coupon_type}
                                    onChange={(newValue) => {
                                        setAddCoupon({ ...addCoupon, coupon_type: newValue.target.value })
                                    }}
                                    className='bg-transparent w-full md:h-[42px] h-[40px] pr-5 outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select One' >
                                    <option value='' className='p-5'>Select One</option>
                                    <option value='For Products' className='p-5'>For Products</option>
                                    <option value='For Categories' className='p-5'>For Categories</option>
                                    <option value='For Total Orders' className='p-5'>For Total Orders</option>
                                    <option value='Single Use Coupon' className='p-5'>Single Use Coupon</option>
                                </select>
                            </div>
                        </div>

                        {addCoupon.coupon_type !== 'Select One' && <div className='md:w-auto w-full'>
                            {addCoupon.coupon_type === 'For Products' && <div className='md:w-auto w-full'>

                                <p className='text-black font-semibold text-base mt-5'>Add Your Product Base Coupon</p>

                                <div className='flex flex-col justify-start items-start md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Coupon code</p>
                                    <div className='flex justify-start items-center bg-white  border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3'>
                                        <p className='text-sm font-normal text-black NunitoSans'>HLO</p>
                                        <input type='text' className='outline-none text-sm font-normal text-black NunitoSans'
                                            value={addCoupon?.coupon_code}
                                            onChange={((e) => {
                                                setAddCoupon({ ...addCoupon, coupon_code: e.target.value })
                                            })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className='md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Product</p>
                                    <div className='md:w-[733px] w-full'>
                                        <SelectSearch options={productList} placeholder="Select Product Name" search value={addCoupon?.product_name}
                                            onChange={handleChange1} />
                                    </div>
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Date</p>
                                    <input type='date' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                        value={addCoupon?.date}
                                        onChange={((e) => {
                                            setAddCoupon({ ...addCoupon, date: e.target.value })
                                        })}
                                        required
                                    />
                                </div>

                                <div className='mt-5 flex gap-[20px]'>
                                    <div className='flex flex-col justify-start items-start'>
                                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Discount</p>
                                        <input type='number' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[500px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                            value={addCoupon?.Discount}
                                            onChange={((e) => {
                                                setAddCoupon({ ...addCoupon, Discount: e.target.value })
                                            })}
                                            required
                                        />
                                    </div>

                                    <div className='flex flex-col justify-start items-start'>
                                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Discount Type</p>
                                        <div className='px-3 w-full bg-white border border-custom-offWhite rounded'>
                                            <select className='bg-white md:h-[42px] h-[40px] pr-5 md:w-[190px] w-full  outline-none text-custom-darkGrayColor text-base font-light'
                                                value={addCoupon.discount_type}
                                                onChange={(newValue) => {
                                                    setAddCoupon({ ...addCoupon, discount_type: newValue.target.value })
                                                }}
                                                required
                                            >
                                                <option value='Percentage' className='p-5'>Percentage</option>
                                                <option value='Normal' className='p-5'>Normal</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Visibility</p>
                                    <div className='px-3 bg-white border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded text-sm font-normal text-black NunitoSans'>
                                        <select
                                            value={addCoupon.Visibility}
                                            onChange={(newValue) => {
                                                setAddCoupon({ ...addCoupon, Visibility: newValue.target.value })
                                            }}
                                            className='bg-transparent w-full md:h-[42px] h-[40px] pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Gender' >
                                            <option value='true' className='p-5'>Yes</option>
                                            <option value='false' className='p-5'>No</option>
                                        </select>
                                    </div>
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Status</p>
                                    <div className='px-3 bg-white border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded text-sm font-normal text-black NunitoSans'>
                                        <select
                                            value={addCoupon.status}
                                            onChange={(newValue) => {
                                                setAddCoupon({ ...addCoupon, status: newValue.target.value })
                                            }}
                                            className='bg-transparent w-full md:h-[42px] h-[40px] pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Gender' >
                                            <option value='true' className='p-5'>Show</option>
                                            <option value='false' className='p-5'>Hide</option>
                                        </select>
                                    </div>
                                </div>
                            </div>}

                            {addCoupon.coupon_type === 'For Categories' && <div className='md:w-auto w-full'>

                                <p className='text-black font-semibold text-base mt-5'>Add Your Category Base Coupon</p>

                                <div className='flex flex-col justify-start items-start md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Coupon code</p>
                                    <div className='flex justify-start items-center bg-white  border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3'>
                                        <p className='text-sm font-normal text-black NunitoSans'>HLO</p>
                                        <input type='text' className='outline-none text-sm font-normal text-black NunitoSans'
                                            value={addCoupon?.coupon_code}
                                            onChange={((e) => {
                                                setAddCoupon({ ...addCoupon, coupon_code: e.target.value })
                                            })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className='md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Category</p>
                                    <div className='md:w-[733px] w-full'>
                                        <SelectSearch options={options} placeholder="Select Category Name" search value={addCoupon?.category}
                                            onChange={handleChange} />
                                    </div>
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Date</p>
                                    <input type='date' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                        value={addCoupon?.date}
                                        onChange={((e) => {
                                            setAddCoupon({ ...addCoupon, date: e.target.value })
                                        })}
                                        required
                                    />
                                </div>

                                <div className='mt-5 flex gap-[20px]'>
                                    <div className='flex flex-col justify-start items-start'>
                                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Discount</p>
                                        <input type='number' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[500px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                            value={addCoupon?.Discount}
                                            onChange={((e) => {
                                                setAddCoupon({ ...addCoupon, Discount: e.target.value })
                                            })}
                                            required
                                        />
                                    </div>

                                    <div className='flex flex-col justify-start items-start'>
                                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Discount Type</p>
                                        <div className='px-3 w-full bg-white border border-custom-offWhite rounded'>
                                            <select className='bg-white md:h-[42px] h-[40px] pr-5 md:w-[190px] w-full  outline-none text-custom-darkGrayColor text-base font-light'
                                                value={addCoupon.discount_type}
                                                onChange={(newValue) => {
                                                    setAddCoupon({ ...addCoupon, discount_type: newValue.target.value })
                                                }}
                                                required
                                            >
                                                <option value='Percentage' className='p-5'>Percentage</option>
                                                <option value='Normal' className='p-5'>Normal</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Visibility</p>
                                    <div className='px-3 bg-white border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded text-sm font-normal text-black NunitoSans'>
                                        <select
                                            value={addCoupon.Visibility}
                                            onChange={(newValue) => {
                                                setAddCoupon({ ...addCoupon, Visibility: newValue.target.value })
                                            }}
                                            className='bg-transparent w-full md:h-[42px] h-[40px] pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Gender' >
                                            <option value='true' className='p-5'>Yes</option>
                                            <option value='false' className='p-5'>No</option>
                                        </select>
                                    </div>
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Status</p>
                                    <div className='px-3 bg-white border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded text-sm font-normal text-black NunitoSans'>
                                        <select
                                            value={addCoupon.status}
                                            onChange={(newValue) => {
                                                setAddCoupon({ ...addCoupon, status: newValue.target.value })
                                            }}
                                            className='bg-transparent w-full md:h-[42px] h-[40px] pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Gender' >
                                            <option value='true' className='p-5'>Show</option>
                                            <option value='false' className='p-5'>Hide</option>
                                        </select>
                                    </div>
                                </div>
                            </div>}

                            {addCoupon.coupon_type === 'For Total Orders' && <div className='md:w-auto w-full'>

                                <p className='text-black font-semibold text-base mt-5'>Add Your Cart Base Coupon</p>

                                <div className='flex flex-col justify-start items-start md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Coupon code</p>
                                    <div className='flex justify-start items-center bg-white  border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3'>
                                        <p className='text-sm font-normal text-black NunitoSans'>HLO</p>
                                        <input type='text' className='outline-none text-sm font-normal text-black NunitoSans'
                                            value={addCoupon?.coupon_code}
                                            onChange={((e) => {
                                                setAddCoupon({ ...addCoupon, coupon_code: e.target.value })
                                            })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className='md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Minimum Shopping</p>
                                    <input type='number' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                        pattern='Minimum Shopping'
                                        value={addCoupon?.minimum_shopping}
                                        onChange={((e) => {
                                            setAddCoupon({ ...addCoupon, minimum_shopping: e.target.value })
                                        })}
                                        required
                                    />
                                </div>

                                <div className='mt-5 flex gap-[20px]'>
                                    <div className='flex flex-col justify-start items-start'>
                                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Discount</p>
                                        <input type='number' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[500px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                            value={addCoupon?.Discount}
                                            onChange={((e) => {
                                                setAddCoupon({ ...addCoupon, Discount: e.target.value })
                                            })}
                                            required
                                        />
                                    </div>

                                    <div className='flex flex-col justify-start items-start'>
                                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Discount Type</p>
                                        <div className='px-3 w-full bg-white border border-custom-offWhite rounded'>
                                            <select className='bg-white md:h-[42px] h-[40px] pr-5 md:w-[190px] w-full  outline-none text-custom-darkGrayColor text-base font-light'
                                                value={addCoupon.discount_type}
                                                onChange={(newValue) => {
                                                    setAddCoupon({ ...addCoupon, discount_type: newValue.target.value })
                                                }}
                                                required
                                            >
                                                <option value='Percentage' className='p-5'>Percentage</option>
                                                <option value='Normal' className='p-5'>Normal</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className='md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Maximum Discount Amount</p>
                                    <input type='number' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                        pattern='Maximum Discount Amount'
                                        value={addCoupon?.maximum_discount_amount}
                                        onChange={((e) => {
                                            setAddCoupon({ ...addCoupon, maximum_discount_amount: e.target.value })
                                        })}
                                        required
                                    />
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Date</p>
                                    <input type='date' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                        value={addCoupon?.date}
                                        onChange={((e) => {
                                            setAddCoupon({ ...addCoupon, date: e.target.value })
                                        })}
                                        required
                                    />
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Visibility</p>
                                    <div className='px-3 bg-white border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded text-sm font-normal text-black NunitoSans'>
                                        <select
                                            value={addCoupon.Visibility}
                                            onChange={(newValue) => {
                                                setAddCoupon({ ...addCoupon, Visibility: newValue.target.value })
                                            }}
                                            className='bg-transparent w-full md:h-[42px] h-[40px] pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Gender' >
                                            <option value='true' className='p-5'>Yes</option>
                                            <option value='false' className='p-5'>No</option>
                                        </select>
                                    </div>
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Status</p>
                                    <div className='px-3 bg-white border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded text-sm font-normal text-black NunitoSans'>
                                        <select
                                            value={addCoupon.status}
                                            onChange={(newValue) => {
                                                setAddCoupon({ ...addCoupon, status: newValue.target.value })
                                            }}
                                            className='bg-transparent w-full md:h-[42px] h-[40px] pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Gender' >
                                            <option value='true' className='p-5'>Show</option>
                                            <option value='false' className='p-5'>Hide</option>
                                        </select>
                                    </div>
                                </div>
                            </div>}

                            {addCoupon.coupon_type === 'Single Use Coupon' && <div className='md:w-auto w-full'>

                                <p className='text-black font-semibold text-base mt-5'>Add Your Single Use Coupon</p>

                                <div className='flex flex-col justify-start items-start md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Coupon code</p>
                                    <div className='flex justify-start items-center bg-white  border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3'>
                                        <p className='text-sm font-normal text-black NunitoSans'>HLO</p>
                                        <input type='text' className='outline-none text-sm font-normal text-black NunitoSans'
                                            value={addCoupon?.coupon_code}
                                            onChange={((e) => {
                                                setAddCoupon({ ...addCoupon, coupon_code: e.target.value })
                                            })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className='md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Minimum Shopping</p>
                                    <input type='number' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                        pattern='Minimum Shopping'
                                        value={addCoupon?.minimum_shopping}
                                        onChange={((e) => {
                                            setAddCoupon({ ...addCoupon, minimum_shopping: e.target.value })
                                        })}
                                        required
                                    />
                                </div>

                                <div className='mt-5 flex gap-[20px]'>
                                    <div className='flex flex-col justify-start items-start'>
                                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Discount</p>
                                        <input type='number' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[500px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                            value={addCoupon?.Discount}
                                            onChange={((e) => {
                                                setAddCoupon({ ...addCoupon, Discount: e.target.value })
                                            })}
                                            required
                                        />
                                    </div>

                                    <div className='flex flex-col justify-start items-start'>
                                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Discount Type</p>
                                        <div className='px-3 w-full bg-white border border-custom-offWhite rounded'>
                                            <select className='bg-white md:h-[42px] h-[40px] pr-5 md:w-[190px] w-full  outline-none text-custom-darkGrayColor text-base font-light'
                                                value={addCoupon.discount_type}
                                                onChange={(newValue) => {
                                                    setAddCoupon({ ...addCoupon, discount_type: newValue.target.value })
                                                }}
                                                required
                                            >
                                                <option value='Percentage' className='p-5'>Percentage</option>
                                                <option value='Normal' className='p-5'>Normal</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className='md:w-auto w-full mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Maximum Discount Amount</p>
                                    <input type='number' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                        pattern='Maximum Discount Amount'
                                        value={addCoupon?.maximum_discount_amount}
                                        onChange={((e) => {
                                            setAddCoupon({ ...addCoupon, maximum_discount_amount: e.target.value })
                                        })}
                                        required
                                    />
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Date</p>
                                    <input type='date' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                                        value={addCoupon?.date}
                                        onChange={((e) => {
                                            setAddCoupon({ ...addCoupon, date: e.target.value })
                                        })}
                                        required
                                    />
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Visibility</p>
                                    <div className='px-3 bg-white border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded text-sm font-normal text-black NunitoSans'>
                                        <select
                                            value={addCoupon.Visibility}
                                            onChange={(newValue) => {
                                                setAddCoupon({ ...addCoupon, Visibility: newValue.target.value })
                                            }}
                                            className='bg-transparent w-full md:h-[42px] h-[40px] pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Gender' >
                                            <option value='true' className='p-5'>Yes</option>
                                            <option value='false' className='p-5'>No</option>
                                        </select>
                                    </div>
                                </div>

                                <div className='flex flex-col justify-start items-start mt-5'>
                                    <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Status</p>
                                    <div className='px-3 bg-white border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded text-sm font-normal text-black NunitoSans'>
                                        <select
                                            value={addCoupon.status}
                                            onChange={(newValue) => {
                                                setAddCoupon({ ...addCoupon, status: newValue.target.value })
                                            }}
                                            className='bg-transparent w-full md:h-[42px] h-[40px] pr-5  outline-none text-custom-darkGrayColor text-base font-light' placeholder='Select Gender' >
                                            <option value='true' className='p-5'>Show</option>
                                            <option value='false' className='p-5'>Hide</option>
                                        </select>
                                    </div>
                                </div>
                            </div>}
                        </div>}

                        <div className='flex justify-center items-center gap-5'>
                            <button className='bg-custom-red md:w-[274px] w-full md:h-[50px] h-[40px] rounded-[10px] mt-5 NunitoSans text-white text-lg font-bold' type="submit">{addCoupon._id ? 'Update' : 'Add Now'}</button>
                            <p className='bg-custom-red flex justify-center items-center md:w-[274px] w-full md:h-[50px] h-[40px] rounded-[10px] mt-5 NunitoSans text-white text-lg font-bold cursor-pointer' onClick={() => {
                                setShowCoupon(false);
                                setAddCoupon({
                                    category: '',
                                    coupon_code: '',
                                    date: "",
                                    Discount: "",
                                    Visibility: true,
                                    discount_type: "Percentage",
                                })
                            }} >Close</p>
                        </div>
                    </div>
                </form>)}

                <Table columns={columns} data={couponData} />

            </section>
        </section>
    )
}

export default Coupon
