export type ChatSettings = {
  active: boolean;
  allowMessageDelete: boolean;
  allowMessageEdit: boolean;
  deleteEmptyRooms: boolean;
  auditMode: boolean;
  publicUserFields?: string[];
  explicit_room_joins: {
    enabled: boolean;
    send_email: boolean;
    send_notification: boolean;
    redirect: {
      login_uri: string;
      accept_uri: string;
      decline_uri: string;
    };
  };
};
