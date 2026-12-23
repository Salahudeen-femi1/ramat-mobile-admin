import React from "react";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { RiSkipLeftLine, RiSkipRightLine } from "react-icons/ri";
import type { PaginationControlProps } from "../helper/types";

const PaginationControls: React.FC<PaginationControlProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  setCurrentPage,
  setItemsPerPage,
}) => {
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex flex-col gap-3 px-3 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:justify-start">
        <label htmlFor="items-per-page" className="flex items-center gap-2">
          <span className="whitespace-nowrap">Items per page:</span>
        <select
          id="items-per-page"
          value={itemsPerPage}
          className="min-h-9 rounded-md border border-gray-200 bg-white px-2 text-xs outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          onChange={(e) => {
            setCurrentPage(1);
            setItemsPerPage(Number(e.target.value));
          }}
        >
          {[5, 10, 20, 50].map((num) => (
            <option key={num} value={num}>
              {num}
            </option>
          ))}
        </select>
        </label>

        <span className="whitespace-nowrap text-gray-600" aria-live="polite">
          {start} - {end} of {totalItems}
        </span>
      </div>

      <div className="flex items-center justify-center sm:justify-end">
        <button
          type="button"
          aria-label="First page"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(1)}
          className="flex size-10 items-center justify-center rounded-md text-base transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30 sm:size-9"
        >
          <RiSkipLeftLine />
        </button>

        <button
          type="button"
          aria-label="Previous page"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          className="flex size-10 items-center justify-center rounded-md text-xl transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30 sm:size-9"
        >
          <MdKeyboardArrowLeft />
        </button>

        <span className="min-w-16 px-2 text-center text-xs text-gray-600 sm:hidden">
          Page {currentPage} of {totalPages}
        </span>

        <button
          type="button"
          aria-label="Next page"
          disabled={currentPage === totalPages}
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          className="flex size-10 items-center justify-center rounded-md text-xl transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30 sm:size-9"
        >
          <MdKeyboardArrowRight />
        </button>

        <button
          type="button"
          aria-label="Last page"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(totalPages)}
          className="flex size-10 items-center justify-center rounded-md text-base transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30 sm:size-9"
        >
          <RiSkipRightLine />
        </button>
      </div>
    </div>
  );
};

export default PaginationControls;
