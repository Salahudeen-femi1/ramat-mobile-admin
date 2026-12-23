import React from "react";
import type { MenuItem } from "../helper/types";
import Switch from "../component/Switch";
import ActionCell from "../utility/ActionCell";
import ConfirmDialog from "../modal/ConfirmDialog";
import MenuModal from "../modal/MenuModal";
import { toast } from "sonner";
import { useDeleteMenu } from "../service/helper";

interface Props {
    item: MenuItem;
    onToggleAvailability?: (available: boolean) => void;
}

export default function MenuCard({ item, onToggleAvailability }: Props) {
    const soldOut = item.soldOut || !item.available;

    const [confirmDialog, setConfirmDialog] = React.useState(false)
    const [selectedMenu, setSelectedMenu] = React.useState<MenuItem | null>(null)
    const [showEditModal, setShowEditModal] = React.useState(false)

    const deleteMenuMutation = useDeleteMenu();

    const handleDeleteMenu = () => {
        if (!selectedMenu?._id) return;

        deleteMenuMutation.mutate(selectedMenu._id, {
            onSuccess: () => {
                toast.success("Menu deleted successfully");
                setConfirmDialog(false);
            },
            onError: (err: any) => {
                toast.error(err?.response?.data?.message || "Failed to delete Menu");
            }
        })

    }

    return (
        <div className="w-full min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white">

            {/* Image */}

            <div className="relative h-48 sm:h-52">

                <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                />

                {item.featured && (
                    <span className="absolute left-3 top-3 rounded-full bg-green-700 px-3 py-1.5 text-xs font-medium text-white sm:left-4 sm:top-4 sm:px-4 sm:py-2 sm:text-sm">
                        Featured
                    </span>
                )}

                {soldOut && (
                    <>
                        <div className="absolute inset-0 bg-black/40" />

                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="rounded-lg bg-white px-4 py-2 font-medium sm:px-6 sm:py-3">
                                Sold Out
                            </span>
                        </div>
                    </>
                )}
            </div>

            {/* Content */}

            <div className="p-4 sm:p-5">
                <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                        <h2 className="min-w-0 flex-1 break-words font-medium text-[15px] leading-tight">
                            {item.name}
                        </h2>
                        <p className="shrink-0 whitespace-nowrap text-[15px] font-medium text-green-700">
                            N{item.price.toFixed(2)}
                        </p>
                    </div>


                    <p className="break-words text-xs font-medium text-gray-500">{item.description}</p>
                </div>

                <span className="inline-flex mt-4 bg-stone-100 rounded-md px-3 py-1 text-xs uppercase tracking-wide text-neutral-500">
                    {item.category}
                </span>

                <hr className="my-4 text-gray-200 sm:my-5" />
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                        <Switch
                            checked={item.available}
                            onCheckedChange={(checked) => {
                                onToggleAvailability?.(checked);
                            }}
                        />
                        <span className="text-sm text-neutral-600">
                            {item.available ? "Available" : "Unavailable"}
                        </span>
                    </div>

                    <ActionCell
                        rowId={Number(item.id ?? item._id ?? "")}
                        onDelete={() => {
                            setConfirmDialog(true)
                            setSelectedMenu(item)
                        }}
                        onEdit={() => {
                            setSelectedMenu(item);
                            setShowEditModal(true);
                        }}
                    />
                </div>
            </div>

            {
                confirmDialog && (
                    <ConfirmDialog
                        isOpen={confirmDialog}
                        title="Delete Menu"
                        message={`Are you sure you want to delete this menu? This action cannot be undone.`}
                        onCancel={() => setConfirmDialog(false)}
                        onConfirm={handleDeleteMenu}
                        isLoading={false}
                    />
                )
            }

            {showEditModal && (
                <MenuModal
                    onClose={() => setShowEditModal(false)}
                    mode="edit"
                    editingItem={item}
                />
            )}
        </div>
    );
}