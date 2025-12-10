import { Api } from '@/services/service';
import React, { useState, useEffect } from 'react'
import { useRouter } from "next/router";
import { FiEdit } from 'react-icons/fi';
import { IoCloseCircleOutline } from 'react-icons/io5';
import Swal from "sweetalert2";
import isAuth from '@/components/isAuth';
import { FiFilter, FiSearch, FiCalendar, FiMail, FiPhone, FiUser, FiX } from 'react-icons/fi'

function SuperCategories(props) {
    const router = useRouter();
    const [data, setData] = useState({
        name: "",
    });
    const [loadTypeData, setloadTypeData] = useState([]);
    const [productPopup, setProductPopup] = useState(false);
    const [deleteid, setdeleteid] = useState(null);
    const [editid, seteditid] = useState("");
    const [mainFilterData, setMainFilterData] = useState([]);
    const [addAttribute, setAddAttribute] = useState([]);
    // const [attribute, setAttribute] = useState("");
    // const [editAttributeId, setEditAttributeId] = useState("");

    useEffect(() => {
        getalltrucktype();
    }, []);

    const getalltrucktype = async () => {
        props.loader(true);
        Api("get", "getSuperCategory", "", router).then(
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

    const submit = (e) => {
        e.preventDefault();

        let method = "post";
        data.attributes = addAttribute;
        let url = "createSuperCategory";
        if (editid) {
            data.id = data._id
            url = `updateSuperCategory`;
            method = "post";
        }

        Api(method, url, data, router).then(
            (res) => {
                console.log("Post truck type", res);
                setData({
                    name: "",
                });
                setAddAttribute([])
                getalltrucktype();
                seteditid("");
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
                    Api("delete", `deleteSuperCategory/${_id}`, data, router).then(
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

    return (
        <section className=" w-full h-full bg-transparent md:pt-5 pt-2 pb-5 pl-5 pr-5">
            <p className="text-white font-bold  md:text-[32px] text-2xl md:pb-0 pb-3">Super Categories</p>

            <section className='h-full w-full overflow-scroll no-scrollbar md:mt-9 mt-5 md:pb-40 pb-32'>

                <form className="bg-white border border-custom-lightsGrayColor rounded-[10px] p-5 " onSubmit={submit}>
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
                    </div>

                    <div className="flex justify-center items-center pt-5">
                        <button className="md:h-[50px] h-[40px] md:w-[274px] w-full bg-custom-red rounded-[10px] md:text-lg text-base text-white font-bold" type="submit">{data?._id ? 'Update' : 'Submit'}</button>
                    </div>
                </form>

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
                                    <p className="md:text-lg text-[16px] text-gray-800 font-semibold group-hover:text-blue-700 transition-colors duration-200 NunitoSans">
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

export default isAuth(SuperCategories)
