import { Link } from "react-router"
import "./Address.css"
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import {
    AddressDefaultError, deleteAddress, formatAddress, getAddresses, saveAddress, setDefaultAddress,
    type AddressEntry, type AddressInput,
} from "../../api/accountApi"
import addressAreas from "../../assets/address/addressAreas.json"
import { logout } from "../../api/authApi"

const emptyAddress: AddressInput = {
    receiverName: "",
    receiverPhone: "",
    province: "",
    district: "",
    ward: "",
    detailAddress: "",
    isDefault: false,
}

function keepSavedOption(options: string[], savedValue?: string) {
    if (savedValue && !options.includes(savedValue)) {
        return [...options, savedValue]
    }
    return options
}

function checkAddress(data: AddressInput, wardRequired: boolean) {
    if (!data.receiverName || data.receiverName.length > 100) {
        return "Tên người nhận phải có từ 1 đến 100 ký tự"
    }
    if (!/^(0\d{9}|\+84\d{9})$/.test(data.receiverPhone)) {
        return "Số điện thoại phải bắt đầu bằng 0 hoặc +84, theo sau là 9 chữ số"
    }
    if (!data.province) {
        return "Vui lòng chọn tỉnh hoặc thành phố"
    }
    if (wardRequired && !data.ward) {
        return "Vui lòng chọn phường hoặc xã"
    }
    if (!data.detailAddress || data.detailAddress.length > 255) {
        return "Địa chỉ chi tiết phải có từ 1 đến 255 ký tự"
    }
    return ""
}

function Address() {
    const [addresses, setAddresses] = useState<AddressEntry[]>([])
    const [showAddressForm, setShowAddressForm] = useState(false)
    const [selectedAddress, setSelectedAddress] = useState<AddressEntry | null>(null)
    const [addressToDelete, setAddressToDelete] = useState<AddressEntry | null>(null)
    const deleteDialog = useRef<HTMLDialogElement>(null)
    const [addressForm, setAddressForm] = useState<AddressInput>(emptyAddress)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [loadError, setLoadError] = useState("")
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const [reloadCount, setReloadCount] = useState(0)
    const busy = loading || saving || Boolean(loadError)
    const lockDefault = selectedAddress?.isDefault || (!selectedAddress && addresses.length === 0)
    const province = addressAreas.find((area) => area.name === addressForm.province)
    const districts = province?.districts || []
    const district = districts.find((area) => area.name === addressForm.district)
    const wards = addressForm.district ? district?.wards || [] : Array.from(new Set(districts.flatMap((area) => area.wards)))
    const wardRequired = !district || district.wards.length > 0
    const sameProvince = addressForm.province === selectedAddress?.province
    const sameDistrict = sameProvince && addressForm.district === selectedAddress?.district
    const provinceOptions = keepSavedOption(addressAreas.map((area) => area.name), selectedAddress?.province)
    const districtOptions = keepSavedOption(districts.map((area) => area.name), sameProvince ? selectedAddress?.district : "")
    const wardOptions = keepSavedOption(wards, sameDistrict ? selectedAddress?.ward : "")

    useEffect(() => {
        let active = true

        async function loadAddresses() {
            try {
                const data = await getAddresses()
                if (active) setAddresses(data)
            } catch {
                if (active) setLoadError("Không tải được danh sách địa chỉ")
            } finally {
                if (active) setLoading(false)
            }
        }

        loadAddresses()
        return () => { active = false }
    }, [reloadCount])

    function reloadAddresses() {
        setLoading(true)
        setLoadError("")
        setReloadCount((count) => count + 1)
    }

    function handleAdd() {
        setSelectedAddress(null)
        setAddressForm({ ...emptyAddress, isDefault: addresses.length === 0 })
        setShowAddressForm(true)
        setError("")
        setMessage("")
    }

    function handleEdit(address: AddressEntry) {
        setSelectedAddress(address)
        setAddressForm({
            receiverName: address.receiverName,
            receiverPhone: address.receiverPhone,
            province: address.province,
            district: address.district,
            ward: address.ward,
            detailAddress: address.detailAddress,
            isDefault: address.isDefault,
        })
        setShowAddressForm(true)
        setError("")
        setMessage("")
    }

    function handleCloseForm() {
        setShowAddressForm(false)
        setSelectedAddress(null)
        setAddressForm(emptyAddress)
        setError("")
    }

    function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
        const { name, value } = event.target
        if (name === "province") {
            setAddressForm((form) => ({ ...form, province: value, district: "", ward: "" }))
            return
        }
        if (name === "district") {
            setAddressForm((form) => ({ ...form, district: value, ward: "" }))
            return
        }
        setAddressForm((form) => ({ ...form, [name]: value }))
    }

    async function handleSave(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (busy) return

        setMessage("")
        const data = {
            ...addressForm,
            receiverName: addressForm.receiverName.trim(),
            receiverPhone: addressForm.receiverPhone.replace(/\s/g, ""),
            province: addressForm.province.trim(),
            district: addressForm.district.trim(),
            ward: addressForm.ward.trim(),
            detailAddress: addressForm.detailAddress.trim(),
        }
        const validationError = checkAddress(data, wardRequired)
        setError(validationError)
        if (validationError) return

        setSaving(true)
        try {
            await saveAddress(data, selectedAddress?.id)
            setMessage(selectedAddress ? "Đã cập nhật địa chỉ" : "Đã thêm địa chỉ mới")
            handleCloseForm()
        } catch (error) {
            if (error instanceof AddressDefaultError) {
                setSelectedAddress(error.address)
            }
            setError(error instanceof Error ? error.message : "Không lưu được địa chỉ")
        } finally {
            reloadAddresses()
            setSaving(false)
        }
    }

    async function handleSetDefault(id: number) {
        if (busy || showAddressForm) return

        setError("")
        setMessage("")
        setSaving(true)
        try {
            await setDefaultAddress(id)
            setMessage("Đã đặt địa chỉ mặc định")
        } catch (error) {
            setError(error instanceof Error ? error.message : "Không đặt được địa chỉ mặc định")
        } finally {
            reloadAddresses()
            setSaving(false)
        }
    }

    function askDelete(address: AddressEntry) {
        if (busy || showAddressForm) return
        setAddressToDelete(address)
        deleteDialog.current?.showModal()
    }

    async function handleDelete() {
        if (busy || showAddressForm || !addressToDelete) return

        deleteDialog.current?.close()
        setError("")
        setMessage("")
        setSaving(true)
        try {
            await deleteAddress(addressToDelete.id)
            setMessage("Đã xóa địa chỉ")
        } catch (error) {
            setError(error instanceof Error ? error.message : "Không xóa được địa chỉ")
        } finally {
            reloadAddresses()
            setSaving(false)
        }
    }

    const loadFeedback = loadError && (
        <div>
            <p className="addressError" role="alert">{loadError}</p>
            <button className="addressEditButton" type="button" onClick={reloadAddresses}>Thử lại</button>
        </div>
    )

    return (
        <main className="profilePage">
            <div className="profileLayout">
                <aside className="profileMenu">
                    <h2>Tài khoản</h2>
                    <Link to="/profile" className="profileMenuLink">
                        <i className="fa-solid fa-user" aria-hidden="true"></i>
                        <span>Thông tin cá nhân</span>
                    </Link>
                    <Link to="/profile/address" className="profileMenuLink profileMenuActive">
                        <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
                        <span>Địa chỉ của tôi</span>
                    </Link>
                    <Link to="/profile/orders" className="profileMenuLink">
                        <i className="fa-solid fa-receipt" aria-hidden="true"></i>
                        <span>Đơn hàng của tôi</span>
                    </Link>
                    <Link to="/profile/yeu-thich" className="profileMenuLink">
                        <i className="fa-regular fa-heart" aria-hidden="true"></i>
                        Sản phẩm yêu thích
                    </Link>
                    <Link to="/profile/password" className="profileMenuLink">
                        <i className="fa-solid fa-lock" aria-hidden="true"></i>
                        <span>Đổi mật khẩu</span>
                    </Link>
                    <button className="profileMenuLink profileLogout" type="button" onClick={logout}>
                        <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                        <span>Đăng xuất</span>
                    </button>
                </aside>

                <section className="profileContent addressContent">
                    <div className="addressHeader">
                        <h1>Địa chỉ của tôi</h1>
                        <button className="addressAddButton" type="button" onClick={handleAdd} disabled={busy || showAddressForm}>
                            <i className="fa-solid fa-plus" aria-hidden="true"></i>
                            Thêm địa chỉ mới
                        </button>
                    </div>

                    {showAddressForm && (
                        <form className="addressFormPanel" role="dialog" aria-modal="true" aria-labelledby="addressFormTitle" onSubmit={handleSave} noValidate>
                            <div className="addressFormHeader">
                                <h2 id="addressFormTitle">{selectedAddress ? "Sửa địa chỉ" : "Thêm địa chỉ mới"}</h2>
                                <button type="button" aria-label="Đóng" onClick={handleCloseForm} disabled={saving}>
                                    <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                                </button>
                            </div>

                            <fieldset className="addressFormContent" disabled={saving}>
                                <label className="addressFormField">Họ và tên người nhận <span>*</span>
                                    <input type="text" name="receiverName" value={addressForm.receiverName} onChange={handleChange} required />
                                </label>
                                <label className="addressFormField">Số điện thoại <span>*</span>
                                    <input type="tel" name="receiverPhone" value={addressForm.receiverPhone} onChange={handleChange} required />
                                </label>
                                <label className="addressFormField">Tỉnh / Thành phố <span>*</span>
                                    <select name="province" value={addressForm.province} onChange={handleChange} required>
                                        <option value="">-- Chọn Tỉnh / Thành phố --</option>
                                        {provinceOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                                    </select>
                                </label>
                                <label className="addressFormField">Quận / Huyện
                                    <select name="district" value={addressForm.district} onChange={handleChange} disabled={!addressForm.province}>
                                        <option value="">-- Chọn Quận / Huyện (tùy chọn) --</option>
                                        {districtOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                                    </select>
                                </label>
                                <label className="addressFormField">
                                    Phường / Xã {wardRequired && <span>*</span>}
                                    <select name="ward" value={addressForm.ward} onChange={handleChange} disabled={wardOptions.length === 0} required={wardRequired}>
                                        <option value="">{wardRequired ? "-- Chọn Phường / Xã --" : "Khu vực này không có phường / xã"}</option>
                                        {wardOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                                    </select>
                                </label>
                                <label className="addressFormField">
                                    Địa chỉ chi tiết <span>*</span>
                                    <textarea name="detailAddress" value={addressForm.detailAddress} onChange={handleChange} required />
                                </label>
                                <label className="addressDefaultCheck">
                                    <input type="checkbox" checked={addressForm.isDefault} disabled={lockDefault} onChange={(event) => setAddressForm({ ...addressForm, isDefault: event.target.checked })}/>
                                    Đặt làm địa chỉ mặc định
                                </label>
                                {error && <p className="addressError" role="alert">{error}</p>}
                                {loadFeedback}
                            </fieldset>

                            <div className="addressFormFooter">
                                <button className="addressCancelButton" type="button" onClick={handleCloseForm} disabled={saving}>Hủy</button>
                                <button className="addressSaveButton" type="submit" disabled={busy}>
                                    {saving ? "Đang lưu..." : "Lưu địa chỉ"}
                                </button>
                            </div>
                        </form>
                    )}

                    {loading && <p role="status">Đang tải địa chỉ...</p>}
                    {saving && !showAddressForm && <p role="status">Đang cập nhật...</p>}
                    {message && <p className="addressMessage" role="status">{message}</p>}
                    {!showAddressForm && error && <p className="addressError" role="alert">{error}</p>}
                    {!showAddressForm && loadFeedback}
                    {!loading && !loadError && addresses.length === 0 && (
                        <p>Bạn chưa có địa chỉ giao hàng. Hãy thêm địa chỉ mới.</p>
                    )}

                    <div className="addressList">
                        {addresses.map((address) => (
                            <article className={address.isDefault ? "addressCard addressCardDefault" : "addressCard"} key={address.id}>
                                <div className="addressCardTop">
                                    <strong>{address.receiverName}</strong>
                                    {address.isDefault && <span className="addressDefaultBadge">Mặc định</span>}
                                </div>
                                <p>
                                    <i className="fa-solid fa-phone" aria-hidden="true"></i>{address.receiverPhone}
                                </p>
                                <p>
                                    <i className="fa-solid fa-location-dot" aria-hidden="true"></i>{formatAddress(address)}
                                </p>
                                <div className="addressButtons">
                                    {!address.isDefault && (
                                        <button className="addressDefaultButton" type="button" onClick={() => handleSetDefault(address.id)} disabled={busy || showAddressForm}>
                                            <i className="fa-solid fa-circle-check" aria-hidden="true"></i>Đặt làm mặc định
                                        </button>
                                    )}
                                    <button className="addressEditButton" type="button" onClick={() => handleEdit(address)} disabled={busy || showAddressForm}>
                                        <i className="fa-solid fa-pen" aria-hidden="true"></i>Sửa
                                    </button>
                                    <button className="addressDeleteButton" type="button" onClick={() => askDelete(address)} disabled={busy || showAddressForm}>
                                        <i className="fa-solid fa-trash" aria-hidden="true"></i>Xóa
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    <dialog ref={deleteDialog} className="addressDeleteDialog" aria-labelledby="addressDeleteTitle" aria-describedby="addressDeleteQuestion" onClose={() => setAddressToDelete(null)}>
                        <h2 id="addressDeleteTitle">Xóa địa chỉ</h2>
                        <p id="addressDeleteQuestion">Bạn có chắc muốn xóa địa chỉ này không?</p>
                        {addressToDelete && <p><strong>{formatAddress(addressToDelete)}</strong></p>}

                        <div className="addressDeleteActions">
                            <button className="addressCancelButton" type="button" onClick={() => deleteDialog.current?.close()}>Hủy</button>
                            <button className="addressDeleteButton" type="button" onClick={handleDelete} disabled={!addressToDelete || busy}>
                                Xóa
                            </button>
                        </div>
                    </dialog>
                </section>
            </div>
        </main>
    )
}

export default Address
