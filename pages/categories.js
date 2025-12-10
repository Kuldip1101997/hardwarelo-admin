import { Api, ApiFormData } from '@/services/service';
import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from "next/router";
import { FiEdit } from 'react-icons/fi';
import { IoCloseCircleOutline } from 'react-icons/io5';
import Swal from "sweetalert2";
import { MdOutlineFileUpload } from 'react-icons/md';
import isAuth from '@/components/isAuth';
import { IoAddSharp } from "react-icons/io5";
import { produce } from "immer"
import { FiFilter, FiSearch, FiCalendar, FiMail, FiPhone, FiUser, FiX } from 'react-icons/fi'

function Categories(props) {
    const router = useRouter();
    const [data, setData] = useState({
        name: "",
        image: "",
        super_categories: "",
        rank: "",
        banner: [],
        // color_available: false,
    });
    const [singleImg, setSingleImg] = useState('');
    const [loadTypeData, setloadTypeData] = useState([]);
    const [productPopup, setProductPopup] = useState(false);
    const [deleteid, setdeleteid] = useState(null);
    const [editid, seteditid] = useState("");
    const f = useRef(null);
    const f1 = useRef(null);
    const [mainFilterData, setMainFilterData] = useState([]);
    const [addAttribute, setAddAttribute] = useState([]);
    const [attribute, setAttribute] = useState("");
    const [editAttributeId, setEditAttributeId] = useState("");
    const [superCategoryList, setSuperCategoryList] = useState([]);
    const [showCategories, setShowCategories] = useState(false);

    useEffect(() => {
        getalltrucktype();
        getSuperCategory();
    }, []);

    const goToTop = () => {
        console.log('fbsd')
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const getalltrucktype = async () => {
        props.loader(true);
        Api("get", "getCategory", "", router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setloadTypeData(res.data);
                setMainFilterData(res.data);
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    };

    const getSuperCategory = async () => {
        props.loader(true);
        Api("get", "getSuperCategory", "", router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                setSuperCategoryList(res.data);
            },
            (err) => {
                props.loader(false);
                console.log(err);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    };

    const handleInput = (e) => {
        setAttribute(e.target.value);
    };

    const inputAttribute = (e) => {
        e.preventDefault();
        if (attribute.trim() === "") return;

        if (editAttributeId) {
            setAddAttribute((prev) =>
                prev.map((item) =>
                    item.id === editAttributeId ? { ...item, name: attribute } : item
                )
            );
            setEditAttributeId("");
        } else {
            setAddAttribute((prev) => [...prev, { name: attribute, id: Date.now() }]);
        }
        setAttribute("");
    };

    const editAttribute = (id) => {
        const attributeToEdit = addAttribute.find((item) => item.id === id);
        if (attributeToEdit) {
            setAttribute(attributeToEdit.name);
            setEditAttributeId(id);
        }
    };

    // console.log("add Attribute ::", addAttribute);

    const deleteAttribute = (id) => {
        setAddAttribute((prev) => prev.filter((item) => item.id !== id));
    };


    const submit = (e) => {
        e.preventDefault();
        // return

        // if (data?.banner?.length > 0) {
        //     props.toaster({ type: "error", message: 'Upload Banner is required' });
        //     return
        // }

        let method = "post";
        // const data = {
        //     name: addCategory?.categoryName,
        //     image: addCategory?.img,
        //     parameter_type: value
        // }
        data.attributes = addAttribute;
        let url = "createCategory";
        if (editid) {
            data.id = data._id
            url = `updateCategory`;
            method = "post";
        }

        Api(method, url, data, router).then(
            (res) => {
                console.log("Post truck type", res);
                setData({
                    name: "",
                    image: "",
                    super_categories: "",
                    rank: "",
                    banner: [],
                    // color_available: false,
                });
                setAddAttribute([])
                getalltrucktype();
                seteditid("");
                setShowCategories(false)
                if (data?._id) {
                    props.toaster({ type: "success", message: 'Category updated successfully' });
                } else {
                    props.toaster({ type: "success", message: res.data?.message });
                }
            },
            (err) => {
                console.log(err);
                props.loader(false);
                props.toaster({ type: "error", message: err?.message });
            }
        );
    };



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
                    Api("delete", `deleteCategory/${_id}`, data, router).then(
                        (res) => {
                            console.log("res================>", res.data?.meaasge);
                            props.loader(false);

                            getalltrucktype();
                            setProductPopup(false);
                            setdeleteid(null);
                            props.toaster({ type: "success", message: res.data?.meaasge });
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
                    setData({ ...data, image: res.data.file })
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

    const handleImageChanges = (event) => {
        const file = event.target.files[0];
        const datas = new FormData()
        datas.append('file', file)
        props.loader(true);
        ApiFormData("post", "user/fileupload", datas, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res.status) {
                    // setvarients(
                    //     produce((draft) => {
                    //         draft[i].image.push(res.data.file)
                    //     })
                    // );

                    let banner = data?.banner || []
                    console.log(banner)
                    // setTimeout(() => {
                    if (banner?.length > 0) {
                        banner.push(res.data.file)
                    } else {
                        banner = [res.data.file]
                    }
                    console.log(banner)
                    setData({ ...data, banner })
                    // }, 1000);

                    // setvarients(res.data.file)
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
    };

    const closeIcon = (item, inx) => {
        if (inx !== -1) {
            data.banner.splice(inx, 1);
            setData({ ...data })
        }
        // const nextState = produce(imagesArr, draftState => {
        //     if (inx !== -1) {
        //         draftState.splice(inx, 1);
        //     }
        // })
        // setvarients(
        //     produce((draft) => {
        //         // console.log(draft)
        //         draft[i].image = nextState
        //     })
        // );
    }

    return (
        <section className=" w-full h-full bg-transparent md:pt-5 pt-2 pb-5 pl-5 pr-5">
            <p className="text-white font-bold  md:text-[32px] text-2xl md:pb-0 pb-3">Categories</p>

            <section className='h-full w-full overflow-scroll no-scrollbar md:mt-9 mt-5 md:pb-40 pb-32'>
                <div className='flex justify-between'>
                    <p className='text-custom-gray text-base font-semibold'>All Categories</p>
                    {showCategories && (
                        <IoCloseCircleOutline
                            className="text-custom-gray text-3xl cursor-pointer"
                            onClick={() => setShowCategories(false)}
                        />
                    )}

                </div>

                {!showCategories && (<div className="pt-5 flex justify-end items-end">
                    <button className="bg-custom-red text-white md:h-[50px] h-[40px] rounded-[5px] w-[130px] text-xs font-bold" onClick={() => setShowCategories(true)}>ADD Categories</button>

                </div>)}

                {showCategories && (<form className="bg-white border border-custom-lightsGrayColor rounded-[10px] p-5 mt-5" onSubmit={submit}>
                    {/* <div className="flex justify-center items-center">
                        <img className="h-[112px] w-[112px]" src="/truckImg.png" />
                    </div> */}

                    <div className="md:flex flex-col justify-center items-center">
                        <div className="flex flex-col justify-start items-start md:w-auto w-full">
                            <p className="text-custom-lightGrayInputName text-sm font-semibold pb-2">
                                Add Categories
                            </p>
                            <input
                                className="bg-custom-lightGrayInputBg border border-custom-offWhite outline-none md:h-[50px] h-[40px] md:w-[500px] w-full rounded-[5px] px-5 text-sm font-normal text-black"
                                type="text"
                                placeholder="Name of Category"
                                value={data.name}
                                onChange={(e) => {
                                    setData({ ...data, name: e.target.value });
                                }}
                                required
                            />
                        </div>

                        <div className='mt-5 relative'>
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
                        </div>

                        <div className="flex flex-col justify-start items-start md:w-auto w-full mt-5">
                            <p className="text-custom-lightGrayInputName text-sm font-semibold pb-2">
                                Super Categories
                            </p>
                            <div className='relative pr-5 w-full bg-custom-lightGrayInputBg border border-custom-offWhite rounded-[5px]'>
                                <select
                                    className="bg-custom-lightGrayInputBg  outline-none md:h-[50px] h-[40px] md:w-[480px] w-full rounded-[5px] pl-5 text-sm font-normal text-black"
                                    placeholder='Select Super Categories'
                                    value={data.super_categories}
                                    onChange={(newValue) => {
                                        setData({ ...data, super_categories: newValue.target.value })
                                    }}
                                    required
                                >
                                    <option value='' className='p-5'>Select Super Categories</option>
                                    {superCategoryList?.map((item, i) => (<option key={i} value={item._id} className='p-5'>{item.name}</option>))}
                                </select>
                            </div>
                        </div>

                        <div className="flex flex-col justify-start items-start md:w-auto w-full mt-5">
                            <p className="text-custom-lightGrayInputName text-sm font-semibold pb-2">Rank</p>
                            <input
                                className="bg-custom-lightGrayInputBg border border-custom-offWhite outline-none md:h-[50px] h-[40px] md:w-[500px] w-full rounded-[5px] px-5 text-sm font-normal text-black"
                                type="number"
                                placeholder="Rank"
                                value={data.rank}
                                onChange={(e) => {
                                    setData({ ...data, rank: e.target.value });
                                }}
                                required
                            />
                        </div>

                        <div className="flex flex-col justify-start items-start md:w-auto w-full mt-5">
                            <p className="text-custom-lightGrayInputName text-sm font-semibold pb-2">Banner</p>

                            <div className='flex md:justify-start justify-start items-start md:items-center md:w-[500px] w-full md:h-[50px] h-[40px] bg-custom-lightGrayInputBg border border-custom-offWhite rounded-[5px] px-5'>
                                <div className="relative md:mt-0 mt-[6px] cursor-pointer" onClick={() => { f1.current.click(); }}>
                                    <div className="border-2 border-dashed border-custom-newGray md:h-[38px] w-[38px] rounded-[5px] flex flex-col justify-center  items-center bg-white">
                                        <input
                                            className="outline-none bg-custom-light md:w-[90%] w-[85%]"
                                            type="text"
                                        // value={singleImg}
                                        // onChange={(text) => {
                                        //     setSingleImg(text.target.value)
                                        // }}
                                        />
                                    </div>

                                    <div className="absolute md:top-[10px] top-[3px] md:left-[9px] left-[9px]">
                                        <IoAddSharp className="text-black w-[20px] h-[20px]"
                                        />
                                        <input type="file"
                                            ref={f1}
                                            className="hidden"
                                            onChange={(event) => { handleImageChanges(event) }}
                                        />
                                    </div>

                                </div>
                                <p className='text-custom-darkGrayColor text-base font-normal ml-5 md:mt-0 mt-[6px]'>Upload Banner</p>
                            </div>

                            <div className='flex md:flex-row flex-wrap md:gap-5 gap-4 mt-5'>
                                {data?.banner?.map((ig, inx) => (<div className='relative' key={inx}>
                                    <img className='md:w-20 w-[85px] h-20 object-contain' src={ig} />
                                    <IoCloseCircleOutline className='text-red-700 cursor-pointer h-5 w-5 absolute left-[5px] top-[10px]' onClick={() => { closeIcon(ig, inx) }} />
                                </div>
                                ))}
                            </div>

                        </div>

                        {/* <div className='mt-5 flex justify-start items-center md:w-[500px] w-full'>
                            <input className="md:h-[30px] h-[15px] md:w-[30px] w-[15px]" type='checkbox'
                                checked={data?.color_available}
                                onChange={((e) => {
                                    console.log(e)
                                    setData({ ...data, color_available: e.target.checked })
                                })}
                            />
                            <p className='text-custom-lightGrayInputName text-sm font-semibold ml-5'>Color Available</p>
                        </div> */}

                        <div className="mt-5 md:w-[500px] w-full">
                            <p className="text-custom-lightGrayInputName font-semibold text-sm pb-1 ">
                                Attribute
                            </p>
                            <div className="flex gap-3 ">
                                <input
                                    className="border rounded-md text-black  bg-custom-lightGrayInputBg border-custom-offWhite px-4 outline-none md:w-full w-full"
                                    type="text"
                                    value={attribute}
                                    onChange={handleInput}
                                />
                                <button
                                    className="bg-custom-red px-5 font-semibold rounded-md py-3 text-white"
                                    onClick={inputAttribute}
                                >
                                    {editAttributeId ? "Update" : "Add"}
                                </button>
                            </div>

                            <div className="mt-5">
                                <ul>
                                    {addAttribute?.map((item, id) => (
                                        <div key={id} className="flex border w-full justify-between rounded-md bg-custom-lightGrayInputBg my-4 py-1 items-center px-2">
                                            <li className="text-black font-bold">
                                                {item?.name}
                                            </li>
                                            <div className="flex text-2xl gap-2 pt-1">
                                                <FiEdit
                                                    className="text-gray-500 mt-[0.5px]  cursor-pointer"
                                                    onClick={() => editAttribute(item.id)}
                                                />
                                                <IoCloseCircleOutline
                                                    className="text-custom-darkGray text-3xl cursor-pointer"
                                                    onClick={() => deleteAttribute(item.id)}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center items-center pt-5">
                        <button className="md:h-[50px] h-[40px] md:w-[274px] w-full bg-custom-red rounded-[10px] md:text-lg text-base text-white font-bold" type="submit">{data?._id ? 'Update' : 'Submit'}</button>
                    </div>
                </form>)}

                <div className="space-y-4 mt-4">
                    {/* Search Input Container */}
                    <div className="bg-white border-2 border-blue-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
                        <div className="relative">
                            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <input
                                className="bg-gray-50 border-2 border-gray-200 outline-none h-12 w-full pl-12 pr-5 rounded-xl text-gray-800 font-medium text-base placeholder-gray-500 focus:border-blue-600 focus:bg-white transition-all duration-200"
                                type="text"
                                placeholder="Search Categories"
                                onChange={(text) => {
                                    const d = mainFilterData.filter((f) => f.name.toLowerCase().includes(text?.target.value.toLowerCase()))
                                    setloadTypeData(d)
                                }}
                            />
                        </div>
                    </div>

                    {/* Load Type Items */}
                    {loadTypeData.map((item, i) => (
                        <div
                            key={i}
                            className="bg-white border-2 border-blue-100 rounded-xl p-4 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all duration-200 group"
                        >
                            <div className="flex justify-between items-center w-full">
                                <div className="flex justify-start items-center flex-1">
                                    <div className="w-1 h-8 bg-blue-600 rounded-full mr-4"></div>
                                    <div>
                                        <p className="md:text-lg text-[16px] text-gray-800 font-semibold group-hover:text-blue-700 transition-colors duration-200">
                                            {item?.name}
                                        </p>
                                        <div className="w-0 group-hover:w-full h-0.5 bg-blue-600 transition-all duration-300 mt-1"></div>
                                    </div>
                                </div>

                                <div className="flex justify-center items-center space-x-3">
                                    <button
                                        className="p-2 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white transition-all duration-200 group/edit"
                                        onClick={() => {
                                            seteditid(item._id);
                                            setData(item);
                                            setAddAttribute(item.attributes);
                                            goToTop();
                                            setShowCategories(true);
                                        }}
                                    >
                                        <FiEdit className="h-5 w-5" />
                                    </button>

                                    <button
                                        className="p-2 rounded-lg bg-red-50 hover:bg-red-500 text-red-500 hover:text-white transition-all duration-200"
                                        onClick={() => {
                                            deleteCategory(item?._id);
                                        }}
                                    >
                                        <IoCloseCircleOutline className="h-5 w-5" />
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

export default isAuth(Categories)
