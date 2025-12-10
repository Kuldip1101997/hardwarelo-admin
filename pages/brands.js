import React, { useEffect, useState, useRef } from 'react'
import { IoCloseCircleOutline } from "react-icons/io5";
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
// import { Api, ApiFormData } from '@/utils/service';
import { useRouter } from 'next/router'
import Swal from "sweetalert2";
import { MdOutlineFileUpload } from "react-icons/md";
import { FiEdit } from "react-icons/fi";
const JoditEditor = dynamic(() => import('jodit-react'), { ssr: false });
import dynamic from 'next/dynamic';
import { Api, ApiFormData } from '@/services/service';

function Brands(props) {
    const router = useRouter()
    const [open, setOpen] = useState([]);
    const [showCategories, setShowCategories] = useState(false);
    const [categoryData, setCategoryData] = useState([]);
    const [addCategory, setAddCategory] = useState({
        categoryName: '',
        image: "",
        description: "",
    });
    const f = useRef(null);
    const [value, setValue] = useState('')

    const selected = (type) => {
        console.log(type)
        if (open.includes(type)) {
            const data = open.filter((f) => f !== type);
            setOpen(data);
            return;
        }
        open.push(type);
        console.log(open);
        setOpen([...open]);
    };

    useEffect(() => {
        getCategory()
    }, [])

    const getCategory = async () => {
        props.loader(true);
        Api("get", 'getBrand', '', router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setCategoryData(res.data)
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const getCategoryById = async (id) => {
        props.loader(true);
        Api("get", `getBrandById/${id}`, '', router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setAddCategory({
                    categoryName: res?.data?.name,
                    image: res?.data?.image,
                    description: res?.data?.description,
                    _id: res?.data?._id
                })
                setValue(res.data.parameter_type)
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    }

    const createCategory = async (e) => {
        e.preventDefault();
        const data = {
            name: addCategory?.categoryName,
            image: addCategory?.image,
            description: addCategory?.description,
        }
        console.log(data)
        props.loader(true);
        Api("post", 'createBrand', data, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res.status) {
                    setAddCategory({
                        categoryName: '',
                        image: "",
                        description: '',
                    })
                    setValue()
                    setShowCategories(false)
                    getCategory()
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

    const updateCategory = async (e) => {
        e.preventDefault();
        const data = {
            name: addCategory?.categoryName,
            image: addCategory?.image,
            description: addCategory?.description,
            id: addCategory._id,
        }
        console.log(data)
        props.loader(true);
        Api("post", 'updateBrand', data, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res.status) {
                    setAddCategory({
                        categoryName: '',
                        image: "",
                        description: '',
                    })
                    setValue()
                    setShowCategories(false)
                    getCategory()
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

    const deleteCategory = (_id) => {
        Swal.fire({
            title: "Are you sure?",
            text: "You want to proceed with the deletion?",
            icon: "warning",
            showCancelButton: true,
            cancelButtonColor: "#d33",
            confirmButtonText: "Delete"
        })
            .then(function (result) {
                console.log(result)
                if (result.isConfirmed) {

                    const data = {
                        _id,
                    };

                    props.loader(true);
                    Api("delete", `deleteBrand/${_id}`, data, router).then(
                        (res) => {
                            console.log("res================>", res.data?.meaasge);
                            props.loader(false);

                            if (res?.status) {
                                getCategory()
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

    const handleImageChange = (event) => {
        const file = event.target.files[0];
        const datas = new FormData()
        datas.append('file', file)
        props.loader(true);
        ApiFormData("post", "/user/fileupload", datas, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res.status) {
                    setAddCategory({ ...addCategory, image: res.data.file })
                    props.toaster({ type: "success", message: res.data.message });
                }
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
        const reader = new FileReader();
        // let key = event.target.name;
        // reader.onloadend = () => {
        //   const base64 = reader.result;
        //   console.log(base64);
        //   // setData({ ...data, img: base64, profile: file });
        // };

        // if (file) {
        //   reader.readAsDataURL(file);
        // }
    };

    return (
        <section className=" w-full h-full bg-transparent md:pt-5 pt-2 pb-5 px-2">
            <p className="text-white font-bold  md:text-[32px] text-2xl md:pb-0 pb-3 ps-5">Brands</p>

            <section className='bg-white h-full w-full overflow-scroll no-scrollbar md:mt-9 mt-5 md:pb-40 pb-32 px-5 pt-5'>
                <p className='text-custom-gray text-base font-semibold'>All Brands</p>

                {!showCategories && (<div className="py-5 flex justify-end items-end">
                    <button className="bg-custom-red text-white md:h-[50px] h-[40px] rounded-[5px] w-[130px] text-xs font-bold" onClick={() => setShowCategories(true)}>ADD Brand</button>
                </div>)}

                {showCategories && (<form className="py-5 flex flex-col" onSubmit={addCategory._id ? updateCategory : createCategory} >

                    <div className='flex flex-col md:justify-center justify-start md:items-center items-start'>
                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Brand Name</p>
                        <input type='text' className='bg-white outline-none border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black NunitoSans'
                            value={addCategory?.categoryName}
                            onChange={((e) => {
                                setAddCategory({ ...addCategory, categoryName: e.target.value })
                            })}
                            required
                        />
                    </div>

                    <div className='relative'>
                        <div className='flex flex-col md:justify-center justify-start md:items-center items-start pt-5'>
                            <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Upload image</p>
                            <div className='bg-white  border border-custom-offWhite md:h-[42px] h-[40px] md:w-[733px] w-full rounded px-3 text-sm font-normal text-black flex justify-start items-center NunitoSans'>
                                <input type='text' className='bg-white outline-none md:w-[90%] w-[85%]'
                                    value={addCategory?.image}
                                    onChange={((e) => {
                                        setAddCategory({ ...addCategory, image: e.target.value })
                                    })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="absolute top-[55px] md:right-[220px]  right-[10px]">
                            <MdOutlineFileUpload className="text-black h-8 w-8"
                                onClick={() => {
                                    f.current.click();
                                }} />
                            <input type="file"
                                ref={f}
                                className="hidden"
                                onChange={handleImageChange}
                            />
                        </div>
                    </div>

                    {/* <div className='mt-5 relative'>
                            <div className='flex flex-col justify-start items-start'>
                                <p className='text-custom-lightGrayInputName text-sm font-semibold pb-2'>Upload image</p>
                                <div className='bg-custom-lightGrayInputBg  border border-custom-offWhite md:h-[50px] h-[40px] md:w-[500px] w-full rounded-[5px] px-5 text-sm font-normal text-black flex justify-start items-center'>
                                    <input type='text' className='bg-custom-lightGrayInputBg outline-none md:w-[90%] w-[85%]'
                                        value={data?.image}
                                        onChange={((e) => {
                                            setData({ ...data, image: e.target.value })
                                        })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="absolute top-[36px] md:right-[10px]  right-[10px]">
                                <MdOutlineFileUpload className="text-black h-8 w-8"
                                    onClick={() => {
                                        f.current.click();
                                    }} />
                                <input type="file"
                                    ref={f}
                                    className="hidden"
                                    onChange={handleImageChange}
                                />
                            </div>
                        </div> */}

                    <div className='flex flex-col md:justify-center justify-start md:items-center items-start pt-5'>
                        <p className='text-custom-darkGray text-sm font-semibold NunitoSans pb-3'>Brand Description</p>

                        <div className='md:w-[733px] w-full'>
                            <JoditEditor
                                className="editor max-h-screen overflow-auto"
                                rows={8}
                                value={addCategory?.description}
                                onChange={newContent => {
                                    setAddCategory({
                                        ...addCategory,
                                        description: newContent
                                    });
                                }}
                            />
                        </div>
                    </div>

                    <div className='flex justify-center items-center gap-5'>
                        <button className='bg-custom-red md:w-[274px] w-full md:h-[50px] h-[40px] rounded-[10px] mt-5 NunitoSans text-white text-lg font-bold' type="submit">{addCategory._id ? 'Update' : 'Add Now'}</button>
                        <p className='bg-custom-red flex justify-center items-center md:w-[274px] w-full md:h-[50px] h-[40px] rounded-[10px] mt-5 NunitoSans text-white text-lg font-bold cursor-pointer' onClick={() => {
                            setShowCategories(false);
                            setAddCategory({
                                name: "",
                                image: "",
                                description: ""
                            })
                        }} >Close</p>
                    </div>
                </form>)}


                <div className="space-y-4">
                    {categoryData.map((item, i) => (
                        <div
                            key={i}
                            className="bg-white border-2 border-blue-100 rounded-xl p-3 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all duration-300 group"
                        >
                            <div className="flex justify-between items-center w-full">
                                <div className="flex justify-start items-center flex-1">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-2 h-10 bg-gradient-to-b from-blue-600 to-blue-700 rounded-full"></div>
                                        <div>
                                            <p className="md:text-lg text-[16px] font-bold text-gray-800 group-hover:text-blue-700 transition-colors duration-200 NunitoSans">
                                                {item?.name}
                                            </p>
                                            <div className="w-0 group-hover:w-full h-0.5 bg-blue-600 transition-all duration-300 mt-1"></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-center items-center space-x-2">
                                    <button
                                        className="relative p-3 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white transition-all duration-200 group/edit overflow-hidden"
                                        onClick={() => {
                                            setShowCategories(true);
                                            setValue(value);
                                            getCategoryById(item?._id);
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-blue-600 transform scale-0 group-hover/edit:scale-100 transition-transform duration-200 rounded-xl"></div>
                                        <FiEdit className="relative h-5 w-5 z-10" />
                                    </button>

                                    <button
                                        className="relative p-3 rounded-xl bg-red-50 hover:bg-red-500 text-red-500 hover:text-white transition-all duration-200 group/delete overflow-hidden"
                                        onClick={() => {
                                            deleteCategory(item?._id);
                                            console.log(item?._id);
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-red-500 transform scale-0 group-hover/delete:scale-100 transition-transform duration-200 rounded-xl"></div>
                                        <IoCloseCircleOutline className="relative h-6 w-6 z-10" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </section>
    )
}

export default Brands
