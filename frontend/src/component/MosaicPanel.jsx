import {ShoppingCart, CashRegister, ClipboardTextIcon, InvoiceIcon, TruckIcon, AddressBookTabsIcon} from "@phosphor-icons/react";

function MosaicPanel () {
    return (
        <div className="flex justify-center items-center ">
            <div
                className="
                    grid
                    grid-cols-[repeat(10,70px)]
                    grid-rows-[repeat(6,70px)]
                    gap-3
                "
            >
                <div className="col-span-4 row-span-6 border-3 text-gray-700 dark:text-gray-100 border-gray-800 dark:border-gray-100 flex items-end hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-100 hover:dark:text-gray-800 transition delay-150"> 
                    <ShoppingCart className="p-4 " weight="thin" size={180}/> 
                </div>
                <div className="col-span-4 row-span-3 border-3 text-gray-700 dark:text-gray-100 border-gray-800 dark:border-gray-100 flex items-end hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-100 hover:dark:text-gray-800 transition delay-150">
                    <ClipboardTextIcon className="p-4" weight="thin" size={140} />
                </div>
                <div className="col-span-2 row-span-2 border-3 text-gray-700 dark:text-gray-100 border-gray-800 dark:border-gray-100 flex items-center justify-center hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-100 hover:dark:text-gray-800 transition delay-150">
                    <InvoiceIcon weight="thin" size={80}/>
                </div>

                <div className="col-span-4 row-span-3 border-3 text-gray-700 dark:text-gray-100 border-gray-800 dark:border-gray-100 flex items-end hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-100 hover:dark:text-gray-800 transition delay-150">
                    <CashRegister className="p-4" weight="thin" size={140}/>
                </div>
                <div className="col-span-2 row-span-2 col-start-9 row-start-3 border-3 text-gray-700 dark:text-gray-100 border-gray-800 dark:border-gray-100 flex items-center justify-center hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-100 hover:dark:text-gray-800 transition delay-150">
                    <TruckIcon weight="thin" size={80}/>
                </div>

                <div className="col-span-2 row-span-2 col-start-9 row-start-5 border-3 text-gray-700 dark:text-gray-100 border-gray-800 dark:border-gray-100 flex items-center justify-center hover:bg-gray-800 hover:text-gray-50 hover:dark:bg-gray-100 hover:dark:text-gray-800 transition delay-150">
                    <AddressBookTabsIcon weight="thin" size={80}/>
                </div>
            </div>
        </div>
    )
}

export default MosaicPanel;