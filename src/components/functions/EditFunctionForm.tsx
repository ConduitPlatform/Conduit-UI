'use client';

import { ConfigForm } from '@/components/functions/ConfigForm';
import { useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { z } from 'zod';
import {
  schema,
  WebhookOptions,
  CronOptions,
  EventOptions,
  MiddlewareOptions,
  RequestOptions,
  SocketOptions,
} from '@/components/functions/zod';
import {
  toInputParams,
  toParamRows,
  toReturnRow,
  toReturns,
} from '@/components/functions/definition';
import { rhfZodResolver } from '@/lib/zod-form';
import { CodeField } from '@/components/ui/form-inputs/CodeField';
import { Button } from '@/components/ui/button';
import { GetMiddlewaresResponseType } from '@/app/(dashboard)/(modules)/functions/functions/new/page';
import { editFunction } from '@/lib/api/functions';
import { toast } from '@/lib/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { FunctionModel } from '@/lib/models/functions';

type CreateFunctionFormProps = {
  middlewares: GetMiddlewaresResponseType;
  functionData: FunctionModel;
};

export const EditFunctionForm = ({
  middlewares,
  functionData,
}: CreateFunctionFormProps) => {
  const router = useRouter();
  const form = useForm<z.infer<typeof schema>>({
    mode: 'onChange',
    resolver: rhfZodResolver(schema),
    defaultValues: {
      functionName: functionData.name,
      functionCode: functionData.functionCode,
      functionType: functionData.functionType,
      timeout: functionData.timeout,
      ...(functionData.functionType === 'request' ||
      functionData.functionType === 'webhook'
        ? {
            options: {
              functionType: functionData.functionType,
              verb: functionData.inputs?.method!,
              middlewares: functionData.inputs?.auth ? ['authMiddleware'] : [],
              http: {
                verb: functionData.inputs?.method!,
                queryParams: toParamRows(functionData.inputs?.queryParams),
                urlParams: toParamRows(functionData.inputs?.urlParams),
                returnTypes: toReturnRow(functionData.returns),
                bodyParams: toParamRows(functionData.inputs?.bodyParams),
              },
            },
          }
        : {}),
      ...(functionData.functionType === 'event'
        ? {
            options: {
              functionType: functionData.functionType,
              eventName: functionData.inputs?.event!,
            },
          }
        : {}),
      ...(functionData.functionType === 'cron'
        ? {
            options: {
              functionType: functionData.functionType,
              cronString:
                functionData.inputs?.cronPattern ??
                functionData.inputs?.event ??
                '',
              timezone: functionData.inputs?.timezone?.trim() || 'UTC',
            },
          }
        : {}),
      ...(functionData.functionType === 'socket'
        ? {
            options: {
              functionType: functionData.functionType,
            },
          }
        : {}),
      ...(functionData.functionType === 'middleware'
        ? {
            options: {
              functionType: functionData.functionType,
            },
          }
        : {}),
    },
  });

  const submit = async (data: z.infer<typeof schema>) => {
    let { options } = data;
    if (options.functionType === 'webhook') {
      type WebhookOptionsType = z.infer<typeof WebhookOptions>;
      options = options as WebhookOptionsType;
      editFunction(functionData._id, {
        name: data.functionName,
        functionCode: data.functionCode,
        functionType: data.functionType,
        timeout: data.timeout,
        inputs: {
          auth: options.middlewares.includes('authMiddleware'),
          method: options.http.verb,
          ...toInputParams(
            options.http.verb,
            options.http,
            functionData.inputs
          ),
        },
        returns: toReturns(options.http.returnTypes),
      })
        .then(() => {
          toast({
            title: 'Functions',
            description: 'Function uploaded successfully',
          });
          router.push('/functions/functions');
        })
        .catch(() =>
          toast({
            title: 'Functions',
            description: 'Failed to upload function',
          })
        );
    } else if (options.functionType === 'request') {
      type RequestOptionsType = z.infer<typeof RequestOptions>;
      options = options as RequestOptionsType;
      editFunction(functionData._id, {
        name: data.functionName,
        functionCode: data.functionCode,
        functionType: data.functionType,
        timeout: data.timeout,
        inputs: {
          auth: options.middlewares.includes('authMiddleware'),
          method: options.verb,
          ...toInputParams(options.verb, options.http, functionData.inputs),
        },
        returns: toReturns(options.http.returnTypes),
      })
        .then(() => {
          toast({
            title: 'Functions',
            description: 'Function uploaded successfully',
          });
          router.push('/functions/functions');
        })
        .catch(() =>
          toast({
            title: 'Functions',
            description: 'Failed to upload function',
          })
        );
    } else if (options.functionType === 'event') {
      type EventOptionsType = z.infer<typeof EventOptions>;
      options = options as EventOptionsType;
      editFunction(functionData._id, {
        name: data.functionName,
        functionCode: data.functionCode,
        functionType: data.functionType,
        timeout: data.timeout,
        inputs: {
          event: options.eventName,
        },
      })
        .then(() => {
          toast({
            title: 'Functions',
            description: 'Function uploaded successfully',
          });
          router.push('/functions/functions');
        })
        .catch(() =>
          toast({
            title: 'Functions',
            description: 'Failed to upload function',
          })
        );
    } else if (options.functionType === 'cron') {
      type CronOptionsType = z.infer<typeof CronOptions>;
      options = options as CronOptionsType;
      editFunction(functionData._id, {
        name: data.functionName,
        functionCode: data.functionCode,
        functionType: data.functionType,
        timeout: data.timeout,
        inputs: {
          cronPattern: options.cronString,
          timezone: options.timezone?.trim() || 'UTC',
        },
      })
        .then(() => {
          toast({
            title: 'Functions',
            description: 'Function uploaded successfully',
          });
          router.push('/functions/functions');
        })
        .catch(() =>
          toast({
            title: 'Functions',
            description: 'Failed to upload function',
          })
        );
    } else if (options.functionType === 'socket') {
      type SocketOptionsType = z.infer<typeof SocketOptions>;
      options = options as SocketOptionsType;
      editFunction(functionData._id, {
        name: data.functionName,
        functionCode: data.functionCode,
        functionType: data.functionType,
        timeout: data.timeout,
      })
        .then(() => {
          toast({
            title: 'Functions',
            description: 'Function uploaded successfully',
          });
          router.push('/functions/functions');
        })
        .catch(() =>
          toast({
            title: 'Functions',
            description: 'Failed to upload function',
          })
        );
    } else if (options.functionType === 'middleware') {
      type MiddlewareOptionsType = z.infer<typeof MiddlewareOptions>;
      options = options as MiddlewareOptionsType;
      editFunction(functionData._id, {
        name: data.functionName,
        functionCode: data.functionCode,
        functionType: data.functionType,
        timeout: data.timeout,
      })
        .then(() => {
          toast({
            title: 'Functions',
            description: 'Function uploaded successfully',
          });
          router.push('/functions/functions');
        })
        .catch(() =>
          toast({
            title: 'Functions',
            description: 'Failed to upload function',
          })
        );
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(submit, () => undefined)}
        className="space-y-4"
      >
        <div className="w-full grid grid-cols-2 gap-x-5 min-h-[600px]">
          <div className="col-span-1 overflow-visible">
            <ConfigForm middlewares={middlewares} />
          </div>
          <div className="flex flex-col bg-code-bg text-sm col-span-1 p-5 h-full text-code-text">
            <span>module.exports = function(grpcSdk, req, res) {' {'}</span>
            <CodeField
              label={''}
              fieldName={'functionCode'}
              placeholder={'Write your code here...'}
              language={'javascript'}
              className="h-full"
            />
            <span>{'}'} </span>
          </div>
        </div>
        <Button>Save Function</Button>
      </form>
    </Form>
  );
};
