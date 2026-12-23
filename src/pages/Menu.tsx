import { useEffect, useState } from "react";
import { IoMdAdd } from "react-icons/io";
import MenuCard from "../card/MenuCard";
import MenuModal from "../modal/MenuModal";
import { useQuery } from "@tanstack/react-query";
import { getMenu } from "../service/apiService";
import type { MenuItem } from "../helper/types";
import { toast } from "sonner";
import { useAvailabilityMutation } from "../service/helper";

export default function Menu() {
  const [showModal, setShowModal] = useState(false);
  const availabilityMutation = useAvailabilityMutation();

  const { data: items = [], isLoading, error: menuError } = useQuery({
    queryKey: ["fetchedMarket"],
    queryFn: getMenu,
  });

  const handleToggleAvailability = (id: string | number | undefined, available: boolean, token: string) => {
    if (id === undefined) {
      toast.error("Unable to update availability: menu item ID is missing.");
      return;
    } else{
      toast.success("Successfully updated meal")
    }

    availabilityMutation.mutate({ id, available, token });
  };

  useEffect(() => {
    if (menuError) {
      const message =
        (menuError as any)?.response?.data?.message ||
        "An error occurred while fetching menu items.";

      toast.error(message);
    }
  }, [menuError]);

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-gray-500 text-sm">Loading menu items...</p>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-gray-900">Menu management</h3>
          <p className="mt-1 text-sm text-gray-500">
            Configure your restaurant's digital offerings and availability.
          </p>
        </div>
        <div className="flex items-center sm:shrink-0">
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm text-white transition hover:opacity-90 sm:w-auto"
          >
            <IoMdAdd aria-hidden="true" size={18} />
            Add New Meal
          </button>
        </div>
      </div>

      {
        items.length === 0 && !isLoading ? (
          <div className="flex min-h-[35vh] items-center justify-center px-4 text-center">
            <p className="text-gray-500 text-sm">No menu items available.</p>
          </div>
        ) : (
          <div className="mt-6 grid min-w-0 grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
            {items.map((item: MenuItem) => (
              <MenuCard
                key={item.id ?? item._id}
                item={item}
                onToggleAvailability={(available) =>
                  handleToggleAvailability(item.id ?? item._id, available, item.token ?? "")
                }
              />
            ))}
          </div>
        )
      }

      {
        showModal && (
          <MenuModal onClose={() => setShowModal(false)} />
        )
      }
    </>
  )
}
