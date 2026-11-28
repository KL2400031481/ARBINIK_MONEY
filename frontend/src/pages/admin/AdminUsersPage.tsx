import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Chip,
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import BlockIcon from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { adminApi, AdminUser } from '../../api/adminApi';
import { useNotification } from '../../context/NotificationContext';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const { showSuccess, showError } = useNotification();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await adminApi.listUsers(page, rowsPerPage);
      setUsers(data.content || []);
      setTotalElements(data.totalElements || 0);
    } catch {
      showError('Failed to fetch platform users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, rowsPerPage]);

  const handleToggleStatus = async (user: AdminUser) => {
    const nextStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      const updated = await adminApi.updateUserStatus(user.id, nextStatus);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      showSuccess(`User ${user.email} is now ${nextStatus}`);
    } catch {
      showError('Failed to update user account status');
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#0A2540', fontFamily: '"Outfit", sans-serif' }}>
            User Management
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748B' }}>
            Administrative directory of verified clients and assigned security roles.
          </Typography>
        </Box>
        <Tooltip title="Refresh">
          <IconButton onClick={fetchUsers} sx={{ bgcolor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: 2 }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Client Name</TableCell>
                  <TableCell>Email Address</TableCell>
                  <TableCell>Roles</TableCell>
                  <TableCell align="center">Failed Logins</TableCell>
                  <TableCell align="center">Account Status</TableCell>
                  <TableCell align="right">Registered</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      Loading user directory...
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      No registered users found.
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((u) => (
                    <TableRow key={u.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {u.firstName} {u.lastName}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>{u.email}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {u.roles.map((r) => (
                            <Chip key={r} label={r} size="small" sx={{ fontSize: '0.6875rem', fontWeight: 600 }} />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell align="center">{u.failedLoginAttempts}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={u.status}
                          size="small"
                          color={u.status === 'ACTIVE' ? 'success' : 'error'}
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.8125rem', color: '#64748B' }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          color={u.status === 'ACTIVE' ? 'error' : 'success'}
                          startIcon={u.status === 'ACTIVE' ? <BlockIcon /> : <CheckCircleIcon />}
                          onClick={() => handleToggleStatus(u)}
                        >
                          {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={totalElements}
            page={page}
            onPageChange={(_e, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </CardContent>
      </Card>
    </Box>
  );
};
