import React, { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../../styles/GetAllUsers.css";
import { Link, useNavigate } from "react-router-dom";
import { HiMiniArrowTurnDownRight } from "react-icons/hi2";
import { GrOrderedList } from "react-icons/gr";
import { BsTrash } from "react-icons/bs";
import { HashLoader } from "react-spinners";

export default function GetAllUsers() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigator = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("http://localhost:4000/admin/users", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (res.ok) {
          const userList = Array.isArray(data) ? data : [];
          setUsers(userList);
        } else {
          toast.error(`Failed: ${data.error || "Unknown error"}`);
          setUsers([]);
        }
      } catch (error) {
        console.error("Error fetching users:", error);
        toast.error("Server error while fetching users");
        setUsers([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, [token]);

  const handleDeleteUser = async (userId) => {
    const confirmMessage = `Are you sure you want to delete this User?\n\nThis action cannot be undone.`;

    if (!window.confirm(confirmMessage)) return;

    try {
      setIsLoading(true);
      const res = await fetch(`http://localhost:4000/admin/user/${userId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();

      if (res.ok) {
        setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
        toast.success("User deleted successfully ✅");
      } else {
        toast.error(`Failed to delete user: ${data.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Server error while deleting user");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <>
      <Link to="/admin" className="back-link">
        &#8592; Back to Home
      </Link>
        <h1 className="users-title">All Users</h1>
      <div className="users-page">
        {isLoading ? (
          <p style={{ textAlign: "center", justifyContent: "center" }}>
            {" "}
            <HashLoader
              color="#36d7b7"
              loading={true}
              size={80}
              style={{ textAlign: "center" }}
            />
          </p>
        ) : users.length > 0 ? (
          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>First Name</th>
                  <th>Last Name</th>
                  <th>Username</th>
                  <th>Registration Date</th>
                  <th>Orders</th>
                  <th>Profile</th>
                  <th>Delete</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="user-row">
                    <td>{user.id}</td>
                    <td>{user.firstname}</td>
                    <td>{user.lastname}</td>
                    <td>{user.username}</td>
                    <td>
                      {new Date(user.registration_date).toLocaleDateString()}
                    </td>
                    <td
                      style={{
                        fontStyle: "initial",
                        fontSize: "16px",
                        cursor: "pointer",
                        color: "gray",
                      }}
                      onClick={() => navigator(`/admin/user-orders/${user.id}`)}
                    >
                      See Orders <GrOrderedList />
                    </td>
                    <td
                      style={{
                        fontStyle: "initial",
                        fontSize: "16px",
                        cursor: "pointer",
                        color: "gray",
                      }}
                      onClick={() =>
                        navigator(`/admin/user-profile/${user.id}`)
                      }
                    >
                      See Profile <HiMiniArrowTurnDownRight />
                    </td>
                    <td>
                      <p
                        onClick={() => handleDeleteUser(user.id)}
                        title="Delete the User"
                      >
                        <BsTrash
                          style={{
                            width: "20px",
                            cursor: "pointer",
                            backgroundColor: "transparent",
                            marginLeft: "1.5rem",
                          }}
                        />
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="no-users">No users found.</p>
        )}
        <ToastContainer />
      </div>
    </>
  );
}
