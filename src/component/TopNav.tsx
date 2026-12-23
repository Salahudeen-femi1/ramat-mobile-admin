import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { FaBell, FaSearch } from "react-icons/fa";
import { MdOutlineQrCodeScanner } from "react-icons/md";
import QRScanner from "./Scanner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getOrders, updateOrderTrack } from "../service/apiService";
import { toast } from "sonner";
import type { orderData } from "../helper/types";

interface TopNavProps {
  heading: string;
  subText?: string;
}

const TopNav: React.FC<TopNavProps> = ({ heading, subText }) => {
  // Replace this fallback with data from your authentication state when available.


  const [showScanner, setShowScanner] = useState(false);

  const queryClient = useQueryClient();

  const user = {
    fullname: "Admin User",
    role: "Administrator",
  };

  const initials = user.fullname
    .split(" ")
    .map((name) => name.charAt(0))
    .join("");

  const scanHandled = React.useRef(false);
  const { mutate, isPending } = useMutation({
    mutationFn: async (scannedValue: string) => {
      const orders = await getOrders();
      const matchingOrder = orders.find((order) => {
        const candidate = order as orderData & {
          _id?: string;
          pickupCode?: string;
          code?: string;
        };
        const values = [candidate._id, candidate.order_no, candidate.pickupCode, candidate.code]
          .filter((value): value is string => typeof value === "string")
          .map((value) => value.trim().toLowerCase());
        return values.includes(scannedValue.trim().toLowerCase());
      });

      const matchedId = (matchingOrder as (orderData & { _id?: unknown }) | undefined)?._id;
      const orderId = typeof matchedId === "string"
        ? matchedId
        : /^[a-f\d]{24}$/i.test(scannedValue) ? scannedValue : "";
      if (!orderId) {
        throw new Error("No order matches this QR code or pickup code.");
      }

      return updateOrderTrack(orderId, "picked_up");
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["ongoing-orders"],
      });

      queryClient.invalidateQueries({
        queryKey: ["completed-orders"],
      });
      queryClient.invalidateQueries({
        queryKey: ["orders"],
      });

      setShowScanner(false);
      toast.success("Order marked as picked up");
    },

    onError: (error: unknown) => {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError?.response?.data?.message || (error instanceof Error ? error.message : "Unable to update order."));
      scanHandled.current = false;
      setShowScanner(false);
    },
  });

  const handleScan = useCallback((data: string) => {
    if (scanHandled.current || isPending) return;
    const value = data.trim();
    if (!value) return;

    let orderId = value;

    try {
      const payload = JSON.parse(value) as {
        orderId?: string;
        order_id?: string;
        pickupCode?: string;
        pickup_code?: string;
        code?: string;
        _id?: string;
        id?: string;
      };
      orderId =
        payload.orderId ||
        payload.order_id ||
        payload.pickupCode ||
        payload.pickup_code ||
        payload.code ||
        payload._id ||
        payload.id ||
        value;
    } catch {
      try {
        const url = new URL(value);
        orderId = decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || value);
      } catch {
        orderId = value;
      }
    }

    scanHandled.current = true;
    mutate(orderId);
  }, [isPending, mutate]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between"
    >
      <div>
        <h4 className="text-xl font-semibold text-gray-900">{heading}</h4>
        {subText && <p className="text-sm text-gray-500 mt-0.5">{subText}</p>}
      </div>

      <div className="flex items-center gap-4">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <FaSearch className="text-gray-500" />
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative"
        >
          <FaBell className="text-gray-500" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </motion.div>

        <motion.button
          type="button"
          aria-label="Scan order QR code"
          onClick={() => {
            scanHandled.current = false;
            setShowScanner(true);
          }}
          whileHover={{ scale: 1.05 }}
          className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative"
        >
          <MdOutlineQrCodeScanner className="text-gray-500" size={18} />
        </motion.button>

        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-gray-900">
              {user.fullname}
            </p>
            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="w-10 h-10 rounded-xl bg-purple text-white flex items-center justify-center font-semibold"
          >
            {initials}
          </motion.div>
        </div>
      </div>

      {showScanner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Scan order QR code"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              scanHandled.current = false;
              setShowScanner(false);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Scan pickup QR code</h3>
                <p className="text-sm text-gray-500">The order will be marked as picked up.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  scanHandled.current = false;
                  setShowScanner(false);
                }}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            {isPending ? (
              <div className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-600">
                Updating order status...
              </div>
            ) : (
              <QRScanner
                onScan={handleScan}
                onError={(message) => toast.error(message)}
              />
            )}
          </div>
        </div>
      )}
    </motion.header>
  );
};

export default TopNav;
