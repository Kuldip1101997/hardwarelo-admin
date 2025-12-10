import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from "next/router";
import { IoCloseCircleOutline } from "react-icons/io5";
import { Api, ApiFormData } from '@/services/service';
import isAuth from '@/components/isAuth';
import { MdOutlineFileUpload, MdAdd, MdCloudUpload } from 'react-icons/md';
import { FiImage, FiPercent, FiMapPin } from 'react-icons/fi';
function Settings(props) {
    const router = useRouter();
    const [submitted, setSubmitted] = useState(false);
    const f = useRef(null);
    const [carouselImg, setCarouselImg] = useState([]);
    const [singleImg, setSingleImg] = useState('');
    const [settingsId, setSettingsId] = useState('');
    const [singleUrl, setSingleUrl] = useState('');
    const [vat, setVat] = useState('');
    const [pickupPoint, setPickupPoint] = useState('');

    useEffect(() => {
        getsetting()
    }, [])

    const handleImageChange = (event) => {
        const file = event.target.files[0];
        const data = new FormData()
        data.append('file', file)
        props.loader(true);
        ApiFormData("post", "/user/fileupload", data, router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res.status) {
                    setSingleImg(res.data.file)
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

    const submit = (e) => {
        e.preventDefault();
        console.log(carouselImg);
        props.loader(true);
        let data = {
            carousel: carouselImg,
            vat,
            pickupPoint,
        };
        if (settingsId) {
            data.id = settingsId
        }
        console.log(data);
        props.loader(true);
        Api("post", `${settingsId ? `updatesetting` : `createsetting`}`, data, router).then(
            (res) => {
                console.log("res================>", res);
                props.loader(false);

                if (res?.success) {
                    setPickupPoint('')
                    setVat('')
                    setSubmitted(false);
                    props.toaster({ type: "success", message: res?.message });
                } else {
                    props.loader(false);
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

    const getsetting = async () => {
        props.loader(true);
        Api("get", 'getsetting', '', router).then(
            (res) => {
                props.loader(false);
                console.log("res================>", res);
                if (res?.success) {
                    if (res?.setting.length > 0) {
                        setSettingsId(res?.setting[0]._id)
                        setCarouselImg(res?.setting[0].carousel)
                    }
                    // setCarouselImg(res?.setting)
                    // props.toaster({ type: "success", message: res?.message });
                } else {
                    props.loader(false);
                    console.log(res?.data?.message);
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

    const closeIcon = (item) => {
        const d = carouselImg.filter((f) => f !== item);
        setCarouselImg(d)
    }

    return (
        <>
            <section className="w-full h-full bg-transparent md:pt-5 pt-2 pb-5 pl-5 pr-5">
                {/* Header */}
                {/* <div className="mb-8">
                    <h1 className="text-white font-bold md:text-4xl text-3xl md:pb-0 pb-3 tracking-tight">
                        Carousel Manager
                    </h1>
                </div> */}

                <p className="text-white font-bold  md:text-[32px] text-2xl md:pb-0 pb-3">Carousel Manager</p>

                {/* Main Form Container */}
                <section className="px-8 pt-8 bg-white rounded-2xl shadow-xl md:mt-9 mt-5 w-full h-full overflow-y-scroll scrollbar-hide overflow-scroll md:pb-40 pb-32">
                    {/* pb-8 */}
                    <form className="w-full space-y-8" onSubmit={submit}>

                        {/* Carousel Images Section */}
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3 mb-6">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <FiImage className="h-5 w-5 text-blue-600" />
                                </div>
                                <h2 className="text-gray-800 text-xl font-bold">Carousel Images</h2>
                            </div>

                            {/* Image Input with Upload */}
                            <div className="relative">
                                <div className="relative">
                                    <input
                                        className="w-full h-14 px-6 pr-16 bg-gray-50 border-2 border-gray-200 rounded-xl outline-none text-gray-800 font-medium placeholder-gray-500 focus:border-blue-600 focus:bg-white transition-all duration-200"
                                        type="text"
                                        placeholder="Enter image URL or upload from device..."
                                        value={singleImg}
                                        onChange={(text) => {
                                            setSingleImg(text.target.value)
                                        }}
                                    />
                                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                                        <button
                                            type="button"
                                            className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors duration-200"
                                            onClick={() => {
                                                f.current.click();
                                            }}
                                        >
                                            <MdCloudUpload className="text-white h-5 w-5" />
                                        </button>
                                        <input
                                            type="file"
                                            ref={f}
                                            className="hidden"
                                            onChange={handleImageChange}
                                        />
                                    </div>
                                </div>

                                {submitted && carouselImg.carousel_image === "" && (
                                    <p className="text-red-500 mt-2 text-sm font-medium flex items-center">
                                        <span className="w-4 h-4 bg-red-500 rounded-full mr-2 flex-shrink-0"></span>
                                        Carousel image is required
                                    </p>
                                )}
                            </div>

                            {/* Add Button */}
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all duration-200 hover:shadow-lg transform hover:scale-105"
                                    onClick={() => {
                                        if (singleImg === "") {
                                            props.toaster({ type: "error", message: "Carousel Images is required" });
                                            return
                                        }
                                        setCarouselImg([...carouselImg, singleImg]);
                                        setSingleImg('');
                                    }}
                                >
                                    <MdAdd className="h-5 w-5" />
                                    <span>Add Image</span>
                                </button>
                            </div>

                            {/* Image Gallery */}
                            {carouselImg.length > 0 && (
                                <div className="bg-gray-50 rounded-xl p-6 mt-6">
                                    <h3 className="text-gray-700 font-semibold mb-4 flex items-center">
                                        <FiImage className="mr-2" />
                                        Added Images ({carouselImg.length})
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                        {carouselImg?.map((item, i) => (
                                            <div className="relative group" key={i}>
                                                <div className="relative overflow-hidden rounded-lg bg-white shadow-sm hover:border-blue-300 transition-all duration-200">
                                                    <img
                                                        className="w-full h-24 object-contain "
                                                        src={item}
                                                        alt={`Carousel ${i + 1}`}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="absolute top-2 -right-0.5 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
                                                        onClick={() => { closeIcon(item) }}
                                                    >
                                                        <IoCloseCircleOutline className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* VAT Section */}
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <FiPercent className="h-5 w-5 text-green-600" />
                                </div>
                                <label className="text-gray-800 text-lg font-semibold">VAT Percentage</label>
                            </div>
                            <div className="relative">
                                <input
                                    className="w-full h-14 px-6 bg-gray-50 border-2 border-gray-200 rounded-xl outline-none text-gray-800 font-medium placeholder-gray-500 focus:border-blue-600 focus:bg-white transition-all duration-200"
                                    type="number"
                                    placeholder="Enter VAT percentage (e.g., 18)"
                                    value={vat}
                                    onChange={(text) => {
                                        setVat(text.target.value)
                                    }}
                                    required
                                />
                                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 font-medium">
                                    %
                                </div>
                            </div>
                        </div>

                        {/* Pickup Point Section */}
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                    <FiMapPin className="h-5 w-5 text-purple-600" />
                                </div>
                                <label className="text-gray-800 text-lg font-semibold">Pickup Point</label>
                            </div>
                            <input
                                className="w-full h-14 px-6 bg-gray-50 border-2 border-gray-200 rounded-xl outline-none text-gray-800 font-medium placeholder-gray-500 focus:border-blue-600 focus:bg-white transition-all duration-200"
                                type="text"
                                placeholder="Enter pickup location address..."
                                value={pickupPoint}
                                onChange={(text) => {
                                    setPickupPoint(text.target.value)
                                }}
                                required
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end pt-6 border-t border-gray-200">
                            <button
                                type="submit"
                                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all duration-200 hover:shadow-lg transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-200"
                            >
                                Save Carousel Settings
                            </button>
                        </div>
                    </form>
                </section>
            </section>
        </>
    )
}

export default isAuth(Settings)
