/** Definitions by name: a type, or an object with the type and whether it is required. */
export type FunctionParams = Record<string, unknown>;

interface IWebInputsInterface {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  event?: string;
  cronPattern?: string;
  timezone?: string;
  bodyParams?: FunctionParams;
  urlParams?: FunctionParams;
  queryParams?: FunctionParams;
  auth?: boolean;
}

export type FunctionModel = {
  _id: string;
  name: string;
  functionCode: string;
  functionType:
    | 'request'
    | 'webhook'
    | 'middleware'
    | 'socket'
    | 'event'
    | 'cron';
  inputs?: IWebInputsInterface;
  returns?: string | Record<string, unknown>;
  timeout?: number;
  createdAt: string | Date;
  updatedAt: string | Date;
};

export type FunctionExecutionModel = {
  _id: string;
  serverlessFunction: string | FunctionModel;
  duration: number;
  success: boolean;
  error?: { [key: string]: any };
  logs?: string[];
  createdAt: string | Date;
  updatedAt: string | Date;
};
