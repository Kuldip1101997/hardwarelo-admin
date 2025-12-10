import React, { useMemo, useState, useEffect, useContext } from 'react'
import Table from '@/components/table'
import { FiEdit } from "react-icons/fi";
import { RiDeleteBinLine } from "react-icons/ri";
import { Api } from '@/services/service';
import { useRouter } from 'next/router'
import Swal from "sweetalert2";
import { userContext } from './_app';
import isAuth from '@/components/isAuth';

function Products(props) {
    const router = useRouter()
    const [productsList, setProductsList] = useState([]);
    const [user, setUser] = useContext(userContext);
    const [selectedNewSeller, setSelectedNewSeller] = useState([])
    const [currentPage, setCurrentPage] = useState(1);

    const [pagination, setPagination] = useState({
        totalPages: 1,
        currentPage: 1,
        itemsPerPage: 4,
    });

    useEffect(() => {
        if (user?._id) {
            getProduct(currentPage)
        }
    }, [user, currentPage])

    const getProduct = async (page = 1, limit = 10) => {
        props.loader(true);
        let url
        if (user?.type === "ADMIN") {
            url = `getProduct?page=${page}&limit=${limit}`
        } else if (user?.type === "SELLER") {
            url = `getProduct?seller_id=${user?._id}`
        }
        // `getProduct?seller_id=${user?._id}`
        Api("get", url, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setProductsList(res.data);
                const selectednewIds = res.data.map(f => { if (f.sponsered && f._id) return f._id })
                console.log(selectednewIds)
                setSelectedNewSeller(selectednewIds)
                setPagination(res?.pagination);
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    };

    const deleteProduct = (_id) => {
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
                    Api("delete", `deleteProduct/${_id}`, data, router).then(
                        (res) => {
                            console.log("res================>", res.data?.meaasge);
                            props.loader(false);

                            if (res?.status) {
                                getProduct()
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

    const addNewItem = async (id, sponsered) => {
        const data = {
            sponsered,
            id,
        }
        props.loader(true);
        Api("post", 'updateProduct', data, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res.status) {
                    if (sponsered) {
                        props.toaster({ type: "success", message: 'Item added successfully in sponsore items' });
                    } else {
                        props.toaster({ type: "success", message: 'Item removed successfully from sponsore items' });
                    }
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

    const image = ({ value, row }) => {
        console.log(row.original)
        return (
            <div className="md:p-4 p-2 flex items-center justify-center">
                {row.original && row.original.varients && row.original.varients.length > 0 && <img className='md:h-[76px] md:w-[76px] w-44  rounded-[10px] object-contain' src={row.original.varients[0].image[0]} />}
            </div>
        );
    };

    const productName = ({ value }) => {
        return (
            <div className="p-4 flex flex-col items-center justify-center">
                <p className="text-black text-base font-normal">{value}</p>
            </div>
        );
    };

    const category = ({ row, value }) => {
        return (
            <div className="p-4 flex flex-col items-center justify-center">
                <p className="text-black text-base font-normal">{value}</p>
            </div>
        );
    };

    const price = ({ value }) => {
        return (
            <div className="p-4 flex flex-col items-center justify-center">
                <p className="text-black text-base font-normal">{value}</p>
            </div>
        );
    };

    const bestSeller = ({ value, row }) => {
        return (
            <div className="p-4 flex items-center justify-center">
                <input className='h-5 w-5 text-black' type='checkbox' checked={selectedNewSeller.includes(row?.original?._id)}
                    onChange={(e) => {
                        console.log(e)
                        console.log(selectedNewSeller)
                        if (!selectedNewSeller.includes(row?.original?._id)) {
                            selectedNewSeller.push(row?.original?._id);
                            setSelectedNewSeller([...selectedNewSeller])
                            addNewItem(row?.original?._id, true)
                        } else {
                            const newData = selectedNewSeller.filter(f => f !== row?.original?._id)
                            console.log(newData)
                            setSelectedNewSeller(newData)
                            addNewItem(row?.original?._id, false)
                        }
                    }}
                />
            </div>
        );
    };

    const piece = ({ value }) => {
        return (
            <div className="p-4 flex flex-col items-center justify-center">
                <p className="text-custom-black text-sm font-semibold">63</p>
            </div>
        );
    };

    const availableColor = ({ value }) => {
        return (
            <div className="p-4 flex  items-center justify-center gap-2">
                {value.map((item, i) => (<p key={i} className=" text-base font-normal  rounded-full h-5 w-5 border border-black" style={{ background: item?.color }}></p>))}
            </div>
        );
    };

    const actionHandler = ({ value, row }) => {
        return (
            <div className="bg-custom-offWhiteColor flex items-center  justify-evenly  border border-custom-offWhite rounded-[10px] mr-[10px]">
                <div className="py-[10px] w-[50%] items-center flex justify-center"
                    onClick={() => { router.push(`add-product?id=${row.original._id}`) }}
                >
                    <FiEdit className="text-[22px]  " />
                </div>
                <div className="py-[10px] border-l-[1px] border-custom-offWhite w-[50%] items-center flex justify-center">
                    <RiDeleteBinLine className="text-[red] text-[24px]" onClick={() => deleteProduct(row.original._id)} />
                </div>
            </div>
        );
    };

    const columns = useMemo(
        () => [
            {
                Header: "Image",
                accessor: "username",
                Cell: image,
            },
            {
                Header: "Product Name",
                accessor: "name",
                Cell: productName,
            },
            {
                Header: "Category",
                accessor: "categoryName",
                Cell: category,
            },
            {
                Header: "Price",
                accessor: "price",
                Cell: price,
            },
            // {
            //     Header: "Sponsore Item",
            //     accessor: "sponsered",
            //     Cell: bestSeller,
            // },
            // {
            //     Header: "Piece",
            //     accessor: "pieces",
            //     Cell: piece,
            // },
            // {
            //     Header: "Available Color",
            //     accessor: "varients",
            //     Cell: availableColor,
            // },
            {
                Header: "ACTION",
                Cell: actionHandler,
            },
        ],
        [selectedNewSeller]
    );

    const columns1 = useMemo(
        () => [
            {
                Header: "Image",
                accessor: "username",
                Cell: image,
            },
            {
                Header: "Product Name",
                accessor: "name",
                Cell: productName,
            },
            {
                Header: "Category",
                accessor: "categoryName",
                Cell: category,
            },
            {
                Header: "Price",
                accessor: "price",
                Cell: price,
            },
            // {
            //     Header: "Sponsore Item",
            //     accessor: "sponsered",
            //     Cell: bestSeller,
            // },
            // {
            //     Header: "Piece",
            //     accessor: "pieces",
            //     Cell: piece,
            // },
            // {
            //     Header: "Available Color",
            //     accessor: "varients",
            //     Cell: availableColor,
            // },
            {
                Header: "ACTION",
                Cell: actionHandler,
            },
        ],
        [selectedNewSeller]
    );

    return (
        <div className=" w-full h-full bg-transparent md:pt-3 pt-2 pb-5 pl-5 pr-5">
            {/* pb-[120px] */}
            <div className='md:pt-[0px] pt-[0px] h-full'>
                <p className="text-white font-bold md:text-[32px] text-2xl md:pb-0 pb-3">All Product</p>

                <div className="bg-white h-full pt-5 md:pb-32 pb-28 px-5  rounded-[12px] overflow-scroll md:mt-9 mt-5">
                    {/* md:mr-[10px]  shadow-2xl*/}
                    <div className='flex justify-self-end'>
                    <button className='text-white rounded-lg text-lg bg-custom-blue px-4 py-2'
                    onClick={()=> router.push("/add-product")}
                    > Add product </button>
                    </div>
                    <div className="">
                        <Table 
                        columns={user?.type === "SELLER" ? columns : columns1} data={productsList} 
                        pagination={pagination}
                        onPageChange={(page) => setCurrentPage(page)}
                        currentPage={currentPage}
                        itemsPerPage={pagination.itemsPerPage} />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default isAuth(Products)
