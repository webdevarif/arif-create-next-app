'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import AddStoreForm from "@/app/[locale]/_components/forms/storeForms/AddStoreForm";

interface AddStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddStoreModal({ isOpen, onClose }: AddStoreModalProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Site</DialogTitle>
                    <DialogDescription>
                        Enter your store URL to connect it with Fast Courier. The name will be auto-generated.
                    </DialogDescription>
                </DialogHeader>
                <AddStoreForm />
            </DialogContent>
        </Dialog>
    );
}
