

function GetProducts () {
    return (
        <div className="flex justify-center items-start gap-4 p-4">
            <div className="grid grid-cols-[repeat(10,100px)] grid-rows-[repeat(5,84px)] gap-3">
                <div className="col-span-7 row-span-5 border-3 border-gray-800 dark:border-gray-100">

                </div>

                <div className="col-span-3 row-span-4 border-3 border-gray-800 dark:border-gray-100">

                </div>

                <div className="col-span-3 row-span-1 border-3 border-gray-800 dark:border-gray-100">

                </div>
            </div>
        </div>
    )
}

export default GetProducts;