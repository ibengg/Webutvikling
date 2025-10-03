import { useQuery } from "@apollo/client/react";
import { gql } from "@apollo/client/core";

const TEST_QUERY = gql`
  query TestConnection {
    hello
  }
`;

export default function SimpleTest() {
  const { data, loading, error } = useQuery<{ hello: string }>(TEST_QUERY);

  if (loading) return <div>Connecting to backend...</div>;
  if (error)
    return (
      <div style={{ color: "red" }}>❌ Connection failed: {error.message}</div>
    );
  if (data)
    return (
      <div style={{ color: "green" }}>
        ✅ Connected! Backend says: {data.hello}
      </div>
    );

  return null;
}
