import { createContext, useContext } from "react";

/**
 * The signed-in child's connection, for screens that are not handed it as props (My Calendar, My
 * Plan and the Exam Centre inside CentreIntro). Null in the preview app, which has no server.
 */
const Connection = createContext(null);
export const LiveConnection = Connection.Provider;
export const useLiveConnection = () => useContext(Connection);
