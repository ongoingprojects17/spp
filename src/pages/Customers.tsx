import React, { useState, useEffect } from "react";
import { Card } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { Modal } from "../components/common/Modal";
import { FormInput } from "../components/common/FormInput";
import { DataTable } from "../components/common/DataTable";
import { firestoreService } from "../services/firestore.service";
import type { Customer } from "../types";

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  type CustomerForm = {
    name: string;
    national_id: string;
    address: string;
    phone: string;
    status: "active" | "inactive";
  };

  const [formData, setFormData] = useState<CustomerForm>({
    name: "",
    national_id: "",
    address: "",
    phone: "",
    status: "active",
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const data = await firestoreService.getCustomers();
      setCustomers(data);
    } catch (error) {
      console.error("Error loading customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCustomer) {
        await firestoreService.updateCustomer(
          editingCustomer.customer_id,
          formData
        );
      } else {
        await firestoreService.createCustomer(formData);
      }
      setShowModal(false);
      setEditingCustomer(null);
      resetForm();
      loadCustomers();
    } catch (error) {
      console.error("Error saving customer:", error);
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      national_id: customer.national_id,
      address: customer.address,
      phone: customer.phone,
      status: customer.status,
    });
    setShowModal(true);
  };

  const handleDelete = async (customerId: string) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      try {
        await firestoreService.deleteCustomer(customerId);
        loadCustomers();
      } catch (error) {
        console.error("Error deleting customer:", error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      national_id: "",
      address: "",
      phone: "",
      status: "active",
    });
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "national_id", label: "National ID" },
    { key: "phone", label: "Phone" },
    {
      key: "status",
      label: "Status",
      render: (customer: Customer) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            customer.status === "active"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {customer.status}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (customer: Customer) => (
        <div className="flex space-x-2">
          <Button size="sm" onClick={() => handleEdit(customer)}>
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDelete(customer.customer_id)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Customers</h1>
        <Button onClick={() => setShowModal(true)}>Add Customer</Button>
      </div>

      <Card>
        {loading ? (
          <div className="text-center py-8">Loading customers...</div>
        ) : (
          <DataTable data={customers} columns={columns} />
        )}
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingCustomer(null);
          resetForm();
        }}
        title={editingCustomer ? "Edit Customer" : "Add Customer"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormInput
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <FormInput
            label="National ID"
            value={formData.national_id}
            onChange={(e) =>
              setFormData({ ...formData, national_id: e.target.value })
            }
            required
          />
          <FormInput
            label="Address"
            value={formData.address}
            onChange={(e) =>
              setFormData({ ...formData, address: e.target.value })
            }
            required
          />
          <FormInput
            label="Phone"
            type="tel"
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
            required
          />
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowModal(false);
                setEditingCustomer(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingCustomer ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
